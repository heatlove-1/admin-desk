// 내 PC의 '한글 도우미'(helper/hangul_helper.py)와 이야기합니다.
// 한글(HWP) 파일의 PDF 변환·HWP↔HWPX 변환·한글로 합치기는 한컴오피스 한글이 있어야 하므로 이 도우미가 대신 처리합니다.
import { state } from './store.js'
import { HELPER_EXE_URL } from './config.js'
export { HELPER_EXE_URL }

const base = () => 'http://127.0.0.1:' + (state.settings.helperPort || 8765)
let cache = { at: 0, info: null }

export async function ping(force = false) {
  if (!force && Date.now() - cache.at < 15000) return cache.info
  let info = null
  try {
    const ctl = new AbortController()
    const t = setTimeout(() => ctl.abort(), 1500)
    const r = await fetch(base() + '/ping', { signal: ctl.signal })
    clearTimeout(t)
    if (r.ok) info = await r.json()
  } catch (e) { info = null }
  cache = { at: Date.now(), info }
  return info
}
async function err(r) {
  let msg = r.status + ''
  try { const j = await r.json(); msg = j.error || msg } catch (e) { /* 무시 */ }
  return new Error('한글 도우미 오류: ' + msg)
}
export async function upload(file) {
  const r = await fetch(base() + '/upload', {
    method: 'POST', headers: { 'X-Filename': encodeURIComponent(file.name) }, body: file
  })
  if (!r.ok) throw await err(r)
  return (await r.json()).id
}
function outName(r, fallback) {
  const cd = r.headers.get('X-Filename')
  return cd ? decodeURIComponent(cd) : fallback
}
// to: 'pdf' | 'hwpx' | 'hwp'
export async function convert(file, to) {
  const id = await upload(file)
  const r = await fetch(base() + '/convert', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, to }) })
  if (!r.ok) throw await err(r)
  const blob = await r.blob()
  return { blob, name: outName(r, file.name.replace(/\.[^.]+$/, '') + '.' + to) }
}
export async function merge(files, to, onProgress) {
  const ids = []
  for (let i = 0; i < files.length; i++) {
    if (onProgress) onProgress('도우미로 보내는 중 ' + (i + 1) + '/' + files.length)
    ids.push(await upload(files[i]))
  }
  if (onProgress) onProgress('한글에서 합치는 중… (파일이 많으면 몇 분 걸립니다)')
  const r = await fetch(base() + '/merge', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids, to }) })
  if (!r.ok) throw await err(r)
  return { blob: await r.blob(), name: outName(r, '합친문서.' + to) }
}
export async function text(file) {
  const id = await upload(file)
  const r = await fetch(base() + '/text', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
  if (!r.ok) throw await err(r)
  return (await r.json()).text || ''
}
export async function setAutostart(on) {
  const r = await fetch(base() + '/autostart?on=' + (on ? 1 : 0))
  if (!r.ok) throw await err(r)
  cache.at = 0
  return (await r.json()).autostart
}
export async function quit() {
  try { await fetch(base() + '/quit') } catch (e) { /* 꺼지면서 끊길 수 있음 */ }
  cache = { at: 0, info: null }
}
export const HELPER_HELP = `※ 꼭 켜야 하는 건 아닙니다. HWPX 파일 줄이기·합치기, PDF·이미지 합치기는 도우미 없이 됩니다.
한글 도우미가 필요한 경우: HWP 파일 줄이기 · 한글 → PDF 변환 · HWP 파일 합치기 · 양식이 다른 HWPX 합치기
(한글에서 [다른 이름으로 저장 → HWPX]로 저장해 쓰면 HWP도 도우미 없이 처리됩니다.)

켜는 방법(윈도우 + 한컴오피스 한글 PC)
1) [⬇ 한글 도우미 받기]로 AD-Hangul-Helper.exe 를 받아 더블클릭합니다. (설치 과정 없음)
2) Windows가 'PC 보호' 화면을 띄우면 [추가 정보] → [실행]을 누릅니다.
3) 처음 켤 때 '컴퓨터 켤 때 자동으로 같이 켤까요?'에 [예]를 누르면 다음부터 신경 쓸 필요가 없습니다.
4) 브라우저가 '로컬 네트워크 기기 접근'을 물으면 [허용]을 누릅니다.
※ 화면에 창 없이 뒤에서 일합니다. 파일은 인터넷으로 나가지 않고 내 PC 안(127.0.0.1)에서만 오갑니다.`
