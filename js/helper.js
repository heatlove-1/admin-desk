// 내 PC의 '한글 도우미'(helper/hangul_helper.py)와 이야기합니다.
// 한글(HWP) 파일의 PDF 변환·HWP↔HWPX 변환·한글로 합치기는 한컴오피스 한글이 있어야 하므로 이 도우미가 대신 처리합니다.
import { state } from './store.js'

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
export const HELPER_HELP = `한글(HWP) 파일을 PDF로 바꾸거나, HWP 파일을 줄이거나 한글로 합치려면 내 PC에서 '한글 도우미'를 켜 두어야 합니다.
1) 저장소의 helper 폴더에서 hangul_helper.py 를 내려받습니다(또는 exe 로 만든 파일).
2) 명령 프롬프트에서  python -m pip install pywin32  를 한 번 실행합니다.
3) hangul_helper_실행.bat 을 더블클릭해 켜 둡니다(검은 창을 닫으면 꺼집니다).
4) 처음 연결할 때 브라우저가 '로컬 네트워크 기기 접근'을 물으면 [허용]을 누릅니다.
※ 파일은 인터넷으로 나가지 않고 내 PC 안(127.0.0.1)에서만 오갑니다.`
