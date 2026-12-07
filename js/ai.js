// Gemini API 직접 호출(REST). API 키는 이 브라우저에만 저장되고, 요청은 브라우저에서 Google로 바로 갑니다.
import { state } from './store.js'

export const MODEL_CATALOG = [
  ['gemini-3.8-flash', '권장 · 최신 Flash'],
  ['gemini-3.6-flash', '안정 · 대체 모델로 쓰기 좋음'],
  ['gemini-3.5-flash-lite', '경량 · 빠르고 저렴'],
  ['gemini-3.1-pro-preview', '고급 · 긴 계획서에 강함(권한 필요)'],
  ['gemini-2.5-pro', '구세대 고급'],
  ['gemini-2.5-flash', '구세대']
]
const SUCCESSORS = {
  'gemini-2.0-flash': 'gemini-3.8-flash', 'gemini-2.0-flash-lite': 'gemini-3.5-flash-lite', 'gemini-1.5-flash': 'gemini-3.8-flash',
  'gemini-1.5-pro': 'gemini-3.1-pro-preview', 'gemini-pro': 'gemini-3.8-flash', 'gemini-3.7-flash': 'gemini-3.8-flash',
  'gemini-3.5-flash': 'gemini-3.6-flash', 'gemini-3.1-flash-lite': 'gemini-3.5-flash-lite'
}
const SAFE = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite']
export function resolveModel(n) {
  n = String(n || '').trim().replace(/^models\//, '')
  const seen = new Set()
  while (SUCCESSORS[n] && !seen.has(n)) { seen.add(n); n = SUCCESSORS[n] }
  return n || SAFE[0]
}
export function hasKey() { return !!(state.settings.geminiKey || '').trim() }

export class AIError extends Error {
  constructor(msg, code = 0, kind = '') { super(msg); this.code = code; this.kind = kind }
}
function explain(code, body) {
  const b = String(body || '')
  if (code === 400 && /API key not valid|API_KEY_INVALID/i.test(b)) return 'API 키가 올바르지 않습니다. [설정]에서 키를 다시 넣어 주세요.'
  if (code === 400) return '요청 형식 오류(400): ' + b.slice(0, 160)
  if (code === 401 || code === 403) return '권한이 없습니다(' + code + '). 키 또는 모델 접근 권한을 확인하세요.'
  if (code === 404) return '모델을 찾을 수 없습니다(404).'
  if (code === 429) return /per day|PerDay/i.test(b) ? '오늘 사용 한도를 다 썼습니다(429). 내일 다시 하거나 다른 모델을 고르세요.' : '요청이 많아 잠시 막혔습니다(429). 잠시 뒤 다시 시도하세요.'
  if (code >= 500) return 'Google 서버 오류(' + code + '). 잠시 뒤 다시 시도하세요.'
  return '오류(' + code + '): ' + b.slice(0, 160)
}
const sleep = ms => new Promise(r => setTimeout(r, ms))

// parts: [{text}] 또는 {inline_data:{mime_type,data}}
async function callOnce(model, system, contents, opt, signal) {
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent'
  const body = {
    contents,
    generationConfig: { temperature: opt.temperature ?? 0.35, maxOutputTokens: opt.maxTokens || 8192 }
  }
  if (system) body.systemInstruction = { parts: [{ text: system }] }
  if (opt.json) { body.generationConfig.responseMimeType = 'application/json'; if (opt.schema) body.generationConfig.responseSchema = opt.schema }
  let res
  try {
    res = await fetch(url, {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': state.settings.geminiKey.trim() },
      body: JSON.stringify(body)
    })
  } catch (e) {
    if (e.name === 'AbortError') throw new AIError('취소했습니다.', 0, 'cancel')
    throw new AIError('인터넷 연결 또는 기관 방화벽 때문에 Google AI에 접속하지 못했습니다.', 0, 'net')
  }
  const txt = await res.text()
  if (!res.ok) throw new AIError(explain(res.status, txt), res.status, 'http')
  let data
  try { data = JSON.parse(txt) } catch (e) { throw new AIError('응답을 읽지 못했습니다.', 0, 'parse') }
  const cand = (data.candidates || [])[0]
  if (!cand) {
    const why = data.promptFeedback && data.promptFeedback.blockReason
    throw new AIError(why ? '안전 정책으로 응답이 차단되었습니다(' + why + ').' : '빈 응답입니다.', 0, 'empty')
  }
  const out = ((cand.content || {}).parts || []).map(p => p.text || '').join('')
  if (!out.trim()) throw new AIError(cand.finishReason === 'SAFETY' ? '안전 정책으로 응답이 차단되었습니다.' : '빈 응답입니다.', 0, 'empty')
  return { text: out, finish: cand.finishReason || '', model }
}

// 모델 오류(404/403)면 대체 모델로, 일시 오류(429·5xx·네트워크)면 기다렸다가 다시 시도합니다.
export async function generate({ system = '', contents, json = false, schema = null, temperature, maxTokens, signal, onNote }) {
  if (!hasKey()) throw new AIError('Gemini API 키가 없습니다. [설정]에서 키를 넣거나, [요청문 복사]로 다른 AI 사이트를 이용하세요.', 0, 'nokey')
  const chain = []
  for (const m of [state.settings.model, state.settings.fallbackModel, ...SAFE]) {
    const r = resolveModel(m)
    if (r && !chain.includes(r)) chain.push(r)
  }
  let last = null
  for (const model of chain) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        if (onNote) onNote(model + (attempt ? ' · 다시 시도 ' + attempt : '') + ' 호출 중…')
        const r = await callOnce(model, system, contents, { json, schema, temperature, maxTokens }, signal)
        if (model !== resolveModel(state.settings.model) && onNote) onNote('대체 모델 ' + model + ' 로 작성했습니다.')
        return r
      } catch (e) {
        last = e
        if (e.kind === 'cancel') throw e
        if (e.code === 400 || e.code === 401) throw e
        if (e.code === 404 || e.code === 403) break // 다음 모델
        if (e.code === 429 && /한도/.test(e.message)) break
        if (e.kind === 'net') { if (attempt === 0) { await sleep(1500); continue } throw e } // 연결 문제는 모델을 바꿔도 같습니다
        if (e.code === 429 && attempt < 2) { await sleep([4000, 10000][attempt]); continue }
        if (e.code >= 500 && attempt < 1) { await sleep(3000); continue }
        break
      }
    }
  }
  throw last || new AIError('AI 호출에 실패했습니다.')
}

export function textPart(t) { return { text: t } }
export function dataPart(mime, b64) { return { inline_data: { mime_type: mime, data: b64 } } }

// 개인정보 가리기(되살리기 가능)
const MASK_RULES = [
  ['주민번호', /\b\d{6}[-–]\d{7}\b/g],
  ['휴대전화', /\b01[016789][-. ]?\d{3,4}[-. ]?\d{4}\b/g],
  ['전자우편', /[\w.+-]+@[\w-]+\.[\w.]{2,}/g],
  ['번호', /\b(?!19\d{2}|20\d{2})\d{2,3}-\d{2,6}-\d{2,8}\b/g]
]
export function maskKeep(text, table) {
  text = String(text || '')
  if (!state.settings.maskPersonal) return text
  for (const [label, re] of MASK_RULES) {
    text = text.replace(re, raw => {
      for (const [k, v] of Object.entries(table)) if (v === raw) return k
      const n = 1 + Object.keys(table).filter(k => k.startsWith('〔' + label)).length
      const key = '〔' + label + n + '〕'
      table[key] = raw
      return key
    })
  }
  return text
}
export function unmask(text, table) {
  text = String(text || '')
  for (const [key, val] of Object.entries(table || {})) {
    const m = /^〔(\D+)(\d+)〕$/.exec(key)
    if (!m) { text = text.split(key).join(val); continue }
    const re = new RegExp('[〔\\[【(]\\s*' + m[1] + '\\s*' + m[2] + '\\s*[〕\\]】)]', 'g')
    text = text.replace(re, () => val)
  }
  return text
}
export const MASK_NOTE = '〔휴대전화1〕, 〔번호1〕, 〔전자우편1〕 같은 표시는 가려 둔 연락처다. 지우거나 바꾸지 말고 글자 그대로 옮겨 적는다.'

export const AI_SITES = [
  { key: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/app', color: '#4f7cff' },
  { key: 'claude', name: 'Claude', url: 'https://claude.ai/new', color: '#d97757' },
  { key: 'gpt', name: 'ChatGPT', url: 'https://chatgpt.com/', color: '#10a37f' }
]
