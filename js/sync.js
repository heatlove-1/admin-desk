// 폰·PC 동기화: 내 구글 드라이브(앱스크립트 웹 앱)에 자료를 두고 기기마다 맞춥니다.
// 같은 항목을 양쪽에서 고친 경우만 이 기기 쪽을 남기고, 나머지는 '지난번 동기화 이후 바뀐 쪽'을 따릅니다(3방향 병합).
import { state, save, kvGet, kvSet, DATA_KEYS, flush } from './store.js'
import { toast, openModal, h, $, copyText, nowStamp, esc } from './util.js'
import { qrSvg } from './qr.js'
import { APP, IS_DEMO } from './config.js'

const SYNC_KEYS = DATA_KEYS
// 기기마다 다시 묻지 않도록 함께 넘기는 사용자 정보(글자 크기·테마 같은 화면 설정은 기기별)
export const PROFILE_KEYS = ['userName', 'userCall', 'userDept', 'gmSender', 'avatarChar', 'avatarName']
function localProfile() {
  const s = state.settings
  const p = Object.fromEntries(PROFILE_KEYS.map(k => [k, s[k] ?? '']))
  p.at = s.profileAt || ''
  p.set = !!s.onboarded
  return p
}
function pickProfile(local, remote) {
  if (!remote) return local
  if (!local.set) return remote                      // 이 기기에서 아직 등록 안 함 → 다른 기기 정보
  if (!remote.set) return local
  return (local.at || '') >= (remote.at || '') ? local : remote
}
function applyProfile(p) {
  if (!p) return
  const s = state.settings
  for (const k of PROFILE_KEYS) if (p[k] !== undefined) s[k] = p[k]
  s.profileAt = p.at || s.profileAt || ''
  if (p.set) s.onboarded = true
}
let busy = false
let lastAt = 0
const listeners = new Set()
export function onSyncStatus(fn) { listeners.add(fn) }
function status(s) { for (const f of listeners) try { f(s) } catch (e) { /* 무시 */ } }

export function newKey() {
  const a = new Uint8Array(16); crypto.getRandomValues(a)
  return Array.from(a, b => b.toString(16).padStart(2, '0')).join('')
}
export const isConnected = () => !!(state.settings.syncUrl && state.settings.syncKey) && !IS_DEMO

export function scriptCode(key) {
  return `// ${APP.name} · ${APP.sub} 동기화 (구글 앱스크립트) — ${APP.credit}
// 이 코드는 내 구글 드라이브에 '${APP.name}_동기화.json' 파일 하나를 만들어 자료를 보관합니다.
// 아래 KEY 는 내 앱에서 만든 비밀 열쇠입니다. 다른 사람에게 알려 주지 마세요.
const KEY = '${key}';
const FILE_NAME = '${APP.name}_동기화.json';

// 처음 한 번: 위쪽 함수 목록에서 '권한확인'을 고르고 ▶ 실행 → 권한 허용. (그 뒤 배포)
function 권한확인() {
  const f = getFile_();
  Logger.log('준비 완료: ' + f.getName() + ' 파일을 만들었습니다. 이제 [배포 → 새 배포]를 하세요.');
}

function doGet() {
  return out({ ok: true, app: 'AD sync', msg: '동기화 주소가 맞습니다. 이 주소를 앱의 [설정 → 폰·PC 동기화]에 붙여 넣으세요.' });
}

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, error: '요청 형식 오류' }); }
  if (req.key !== KEY) return out({ ok: false, error: '비밀 열쇠가 맞지 않습니다' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const f = getFile_();
    const cur = JSON.parse(f.getBlob().getDataAsString() || '{"rev":0}');
    if (req.action === 'get') return out({ ok: true, rev: cur.rev || 0, at: cur.at || '', data: cur.data || null });
    if (req.action === 'put') {
      if ((cur.rev || 0) !== (req.baseRev || 0)) return out({ ok: false, conflict: true, rev: cur.rev || 0, data: cur.data || null });
      backupDaily_(f, cur);
      const next = { rev: (cur.rev || 0) + 1, at: new Date().toISOString(), device: req.device || '', data: req.data };
      f.setContent(JSON.stringify(next));
      return out({ ok: true, rev: next.rev, at: next.at });
    }
    return out({ ok: false, error: '알 수 없는 요청' });
  } finally {
    lock.releaseLock();
  }
}

function getFile_() {
  const it = DriveApp.getFilesByName(FILE_NAME);
  if (it.hasNext()) return it.next();
  return DriveApp.createFile(FILE_NAME, '{"rev":0}', MimeType.PLAIN_TEXT);
}

// 하루에 한 번, 바꾸기 전 자료를 '…_백업_날짜.json' 으로 남깁니다(최근 7개).
function backupDaily_(f, cur) {
  if (!cur.at || !cur.data) return;
  const day = cur.at.slice(0, 10);
  const name = FILE_NAME.replace('.json', '_백업_' + day + '.json');
  if (DriveApp.getFilesByName(name).hasNext()) return;
  DriveApp.createFile(name, JSON.stringify(cur), MimeType.PLAIN_TEXT);
  const olds = [];
  const it = DriveApp.searchFiles("title contains '" + FILE_NAME.replace('.json', '_백업_') + "' and trashed = false");
  while (it.hasNext()) olds.push(it.next());
  olds.sort(function (a, b) { return b.getName() < a.getName() ? -1 : 1; });
  olds.slice(7).forEach(function (x) { x.setTrashed(true); });
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
`
}

async function call(body, url = state.settings.syncUrl, key = state.settings.syncKey) {
  let r
  try {
    // text/plain 으로 보내면 앱스크립트가 추가 확인(preflight) 없이 받습니다.
    r = await fetch(url, { method: 'POST', body: JSON.stringify({ key, device: deviceName(), ...body }), redirect: 'follow' })
  } catch (e) { throw new Error('동기화 주소에 접속하지 못했습니다(인터넷·주소 확인).') }
  const t = await r.text()
  let j
  try { j = JSON.parse(t) } catch (e) {
    if (/<html|<!DOCTYPE/i.test(t)) throw new Error('구글 로그인 화면이 돌아왔습니다. 배포할 때 [액세스 권한: 모든 사용자]로 했는지 확인하세요.')
    throw new Error('응답을 읽지 못했습니다.')
  }
  if (!j.ok && !j.conflict) throw new Error(j.error || '동기화 오류')
  return j
}
function deviceName() {
  const ua = navigator.userAgent
  return /iPhone|iPad/.test(ua) ? '아이폰' : /Android/.test(ua) ? '안드로이드' : /Windows/.test(ua) ? 'PC(윈도우)' : 'PC'
}

export async function testConnection(url, key) {
  const j = await call({ action: 'get' }, url, key)
  return j
}

const pick = () => Object.fromEntries(SYNC_KEYS.map(k => [k, state[k] || []]))
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
function merge3(local, base, remote) {
  const out = {}
  for (const k of SYNC_KEYS) {
    const L = new Map((local[k] || []).map(x => [x.id, x]))
    const R = new Map(((remote || {})[k] || []).map(x => [x.id, x]))
    const B = new Map(((base || {})[k] || []).map(x => [x.id, x]))
    const ids = []
    for (const m of [L, R]) for (const id of m.keys()) if (!ids.includes(id)) ids.push(id)
    const res = []
    for (const id of ids) {
      const l = L.get(id), r = R.get(id), b = B.get(id)
      let v
      if (!base) v = l || r                                   // 처음 연결: 합치기(같은 항목은 이 기기 쪽)
      else if (same(l, b)) v = r                              // 이 기기에서 안 바뀜 → 서버 쪽(지움 포함)
      else if (same(r, b)) v = l                              // 서버에서 안 바뀜 → 이 기기 쪽(지움 포함)
      else v = l || r                                         // 양쪽에서 바뀜 → 이 기기 쪽, 한쪽에서 지웠으면 남은 쪽
      if (v) res.push(v)
    }
    out[k] = res
  }
  return out
}

export async function syncNow({ silent = false } = {}) {
  if (!isConnected() || busy) return false
  busy = true
  status({ state: 'busy' })
  try {
    await flush()
    const base = await kvGet('syncBase')
    let remote = await call({ action: 'get' })
    for (let tries = 0; tries < 4; tries++) {
      const merged = merge3(pick(), base, remote.data)
      const prof = pickProfile(localProfile(), (remote.data || {}).profile)
      const changedRemote = !same(merged, Object.fromEntries(SYNC_KEYS.map(k => [k, ((remote.data || {})[k]) || []]))) || !same(prof, (remote.data || {}).profile)
      merged.profile = prof
      let rev = remote.rev
      if (changedRemote || !remote.data) {
        const put = await call({ action: 'put', baseRev: remote.rev, data: merged })
        if (put.conflict) { remote = put; continue }
        rev = put.rev
      }
      const profChanged = !same(prof, localProfile())
      const changedLocal = !same(Object.fromEntries(SYNC_KEYS.map(k => [k, merged[k]])), pick()) || profChanged
      for (const k of SYNC_KEYS) state[k] = merged[k]
      if (profChanged) applyProfile(prof)
      delete merged.profile
      await kvSet('syncBase', merged)
      state.settings.syncRev = rev
      state.settings.lastSync = nowStamp()
      save(changedLocal ? 'import' : 'sync')
      lastAt = Date.now()
      status({ state: 'ok', at: state.settings.lastSync })
      if (!silent) toast('동기화했습니다' + (changedLocal ? ' (다른 기기의 변경을 받았습니다)' : ''))
      return true
    }
    throw new Error('다른 기기와 동시에 바뀌어 잠시 뒤 다시 시도합니다.')
  } catch (e) {
    status({ state: 'err', msg: e.message })
    if (!silent) toast('동기화 실패: ' + e.message, 6000)
    return false
  } finally { busy = false }
}

// 자동 동기화: 켤 때, 고친 뒤 20초, 화면으로 돌아올 때, 5분마다
let t = null
export function initAutoSync(onChange) {
  if (IS_DEMO) return
  onChange(reason => {
    if (!isConnected() || ['sync', 'import', 'settings', 'gm'].includes(reason)) return
    clearTimeout(t); t = setTimeout(() => syncNow({ silent: true }), 20000)
  })
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - lastAt > 60000) syncNow({ silent: true }) })
  setInterval(() => { if (!document.hidden) syncNow({ silent: true }) }, 5 * 60000)
  setTimeout(() => syncNow({ silent: true }), 1500)
}

// 다른 기기 연결: 주소 + 열쇠를 링크(#sync=…)로 묶어 QR로 보여 줍니다.
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))
export function connectLink() {
  const base = (location.protocol.startsWith('http') ? location.origin + location.pathname : 'https://heatlove-1.github.io/admin-desk/')
  return base + '#sync=' + b64u(JSON.stringify({ u: state.settings.syncUrl, k: state.settings.syncKey }))
}
export function showConnectQR() {
  const link = connectLink()
  const body = h('<div class="qrbox"><div data-qr></div><ol class="small steps"><li>폰 카메라로 이 QR을 찍어 링크를 엽니다.</li><li>"이 기기를 동기화에 연결할까요?"에서 [연결]을 누릅니다.</li><li>폰 브라우저 메뉴에서 <b>홈 화면에 추가</b>를 하면 아이콘으로 씁니다.</li></ol><p class="small muted">이 QR에는 비밀 열쇠가 들어 있어요. 다른 사람에게 보여 주지 마세요.</p><button class="btn sm" data-c>링크 복사(메일로 보내기용)</button></div>')
  $('[data-qr]', body).innerHTML = qrSvg(link, 240)
  $('[data-c]', body).onclick = async () => { await copyText(link); toast('링크를 복사했습니다.') }
  openModal({ title: '📱 폰(다른 기기) 연결', body })
}
export async function handleConnectHash(hash = location.hash) {
  const m = /#sync=([A-Za-z0-9_-]+)/.exec(hash)
  if (!m) return false
  history.replaceState(null, '', location.pathname + location.search + '#home')
  let info
  try { info = JSON.parse(unb64u(m[1])) } catch (e) { toast('연결 링크가 올바르지 않습니다.'); return false }
  const ok = await openModal({
    title: '이 기기를 동기화에 연결할까요?',
    body: '<p>PC에서 쓰던 자료를 이 기기와 맞춥니다. 이 기기에 이미 있는 자료는 합쳐집니다.</p><p class="small muted">' + esc(String(info.u || '').slice(0, 60)) + '…</p>',
    buttons: [{ label: '취소', value: false }, { label: '연결', kind: 'primary', value: true }]
  })
  if (!ok) return true
  state.settings.syncUrl = info.u; state.settings.syncKey = info.k
  await kvSet('syncBase', null)
  save('settings')
  await syncNow()
  return true
}
