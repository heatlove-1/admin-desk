// 데이터 보관: 브라우저 IndexedDB (이 PC·이 브라우저에만 저장됩니다)
import { newId, nowStamp, toast } from './util.js'
import { IS_DEMO } from './config.js'

// 데모 체험은 다른 저장소를 써서 실제 자료와 섞이지 않습니다.
const DB_NAME = IS_DEMO ? 'admin-desk-demo' : 'admin-desk'
const DB_VER = 1
let dbp = null
function db() {
  if (dbp) return dbp
  dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB_NAME, DB_VER)
    r.onupgradeneeded = () => {
      const d = r.result
      if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv')
      if (!d.objectStoreNames.contains('images')) d.createObjectStore('images')
    }
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
  return dbp
}
async function tx(store, mode, fn) {
  const d = await db()
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode)
    const s = t.objectStore(store)
    const out = fn(s)
    t.oncomplete = () => res(out && out.result !== undefined ? out.result : out)
    t.onerror = () => rej(t.error)
  })
}
export const kvGet = k => tx('kv', 'readonly', s => s.get(k))
export const kvSet = (k, v) => tx('kv', 'readwrite', s => s.put(v, k))
export const imgPut = (k, blob) => tx('images', 'readwrite', s => s.put(blob, k))
export const imgGet = k => tx('images', 'readonly', s => s.get(k))
export const imgDel = k => tx('images', 'readwrite', s => s.delete(k))
export const imgKeys = () => tx('images', 'readonly', s => s.getAllKeys())

export const DATA_KEYS = ['deadlines', 'schedules', 'tasks', 'memos', 'snippets', 'contacts', 'alarms']

export const DEFAULT_SETTINGS = {
  theme: 'light', fontSize: 15,
  avatarOn: true, avatarChar: 'm', avatarName: '', userName: '', userCall: '선생님',
  geminiKey: '', model: 'gemini-3.8-flash', fallbackModel: 'gemini-3.6-flash', maskPersonal: true,
  helperPort: 8765, notify: true, preAlertMin: 10,
  gmSender: '시교육청', gmDept: '', gcalClientId: '', gcalOn: false,
  compressMaxSide: 1600, compressQuality: 0.75, compressTargetMB: 10,
  aiLinks: true
}

// 폰에서는 비서를 기본으로 끕니다(설정에서 켤 수 있음).
if (/Android|iPhone|Mobile/i.test(navigator.userAgent || '')) DEFAULT_SETTINGS.avatarOn = false

export const state = {
  deadlines: [], schedules: [], tasks: [], memos: [], snippets: [], contacts: [], alarms: [],
  gmHistory: [], settings: { ...DEFAULT_SETTINGS }, gcal: {}
}

const listeners = new Set()
export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn) }
let saveTimer = null
export function save(reason = '') {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(flush, 250)
  for (const fn of listeners) { try { fn(reason) } catch (e) { console.error(e) } }
}
export async function flush() {
  clearTimeout(saveTimer)
  try {
    await kvSet('state', JSON.parse(JSON.stringify(state)))
  } catch (e) {
    console.error(e)
    toast('저장하지 못했습니다: ' + e.message, 4000)
  }
}
export async function resetAll() {
  for (const k of DATA_KEYS) state[k] = []
  state.gmHistory = []; state.gmDraft = null
  state.settings = { ...DEFAULT_SETTINGS }
  await flush()
}
export async function load() {
  let d = null
  try { d = await kvGet('state') } catch (e) { console.error(e) }
  if (d) applyData(d, true)
  // 자동 백업(하루 1개, 최근 7일)
  if (!IS_DEMO) try { await dailyBackup() } catch (e) { console.warn(e) }
}
export function applyData(d, full = false) {
  for (const k of DATA_KEYS) state[k] = Array.isArray(d[k]) ? d[k] : []
  if (full) {
    state.gmHistory = Array.isArray(d.gmHistory) ? d.gmHistory : []
    state.gcal = d.gcal || {}
    if (d.gmDraft) state.gmDraft = d.gmDraft
  }
  state.settings = { ...DEFAULT_SETTINGS, ...(state.settings || {}), ...(d.settings || {}) }
}

async function dailyBackup() {
  const today = new Date().toISOString().slice(0, 10)
  const list = (await kvGet('backups')) || []
  if (list.length && list[0].day === today) return
  const has = DATA_KEYS.some(k => state[k].length)
  if (!has) return
  list.unshift({ day: today, at: nowStamp(), data: exportObject(false) })
  await kvSet('backups', list.slice(0, 7))
}
export async function listBackups() { return (await kvGet('backups')) || [] }

export function exportObject(withSettings = true) {
  const o = { app: 'admin-desk-web', version: 1, saved: nowStamp() }
  for (const k of DATA_KEYS) o[k] = state[k]
  o.gmHistory = state.gmHistory
  if (withSettings) {
    const s = { ...state.settings }
    delete s.geminiKey // 키는 백업 파일에 넣지 않습니다
    o.settings = s
  }
  return o
}

// 데스크앱(compact_desk_data.json) 또는 이 웹앱 백업을 불러옵니다.
export function importObject(d, mode = 'replace') {
  if (!d || typeof d !== 'object') throw new Error('JSON 형식이 아닙니다.')
  const found = DATA_KEYS.filter(k => Array.isArray(d[k]))
  if (!found.length) throw new Error('마감·일정·업무 등의 항목을 찾지 못했습니다.')
  const fix = (k, it) => {
    const o = { ...it }
    if (!o.id) o.id = newId(k.slice(0, 2))
    if (o.images && !Array.isArray(o.images)) o.images = []
    // 데스크앱 이미지(파일 이름)는 웹으로 옮겨 오지 않습니다.
    if (Array.isArray(o.images)) {
      const legacy = o.images.filter(n => !String(n).startsWith('img_web_'))
      o.images = o.images.filter(n => String(n).startsWith('img_web_'))
      if (legacy.length) o.images_legacy = legacy   // [설정 → 데스크앱 사진 가져오기]로 붙입니다
    }
    return o
  }
  for (const k of DATA_KEYS) {
    if (!Array.isArray(d[k])) continue
    const items = d[k].map(it => fix(k, it))
    if (mode === 'merge') {
      const ids = new Set(state[k].map(x => x.id))
      state[k] = state[k].concat(items.filter(x => !ids.has(x.id)))
    } else state[k] = items
  }
  if (Array.isArray(d.gmHistory) && mode !== 'merge') state.gmHistory = d.gmHistory
  if (d.settings && /desk-web$/.test(d.app || '')) {
    const key = state.settings.geminiKey
    state.settings = { ...DEFAULT_SETTINGS, ...d.settings, geminiKey: key }
  }
  save('import')
  return found
}

export function bucket(kind) {
  return { 마감: state.deadlines, 일정: state.schedules, 업무: state.tasks, 메모: state.memos }[kind]
}
export const KIND_KEY = { 마감: 'deadlines', 일정: 'schedules', 업무: 'tasks', 메모: 'memos' }
export const KIND_PREFIX = { 마감: 'dl', 일정: 'sc', 업무: 'tk', 메모: 'mm' }
export function kindOf(item) {
  for (const [k, key] of Object.entries(KIND_KEY)) if (state[key].includes(item)) return k
  return ''
}
export function findById(id) {
  for (const [k, key] of Object.entries(KIND_KEY)) {
    const it = state[key].find(x => x.id === id)
    if (it) return { kind: k, item: it }
  }
  return null
}
export function addItem(kind, data) {
  const it = {
    id: newId(KIND_PREFIX[kind]), title: '', body: '', date: '', time: '', end_date: '',
    place: '', prio: '보통', done: false, hidden: false, link_id: '', repeat: '', images: [],
    ts: nowStamp(), ...data
  }
  state[KIND_KEY[kind]].push(it)
  save('add')
  return it
}
export function removeItem(item) {
  for (const key of Object.values(KIND_KEY)) {
    const i = state[key].indexOf(item)
    if (i >= 0) { state[key].splice(i, 1); save('del'); return true }
  }
  return false
}
