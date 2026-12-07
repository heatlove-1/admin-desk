// 공용 도구: 날짜, 글자, 화면 알림, 대화상자, 파일 내려받기
let seq = 0
export function newId(prefix) {
  seq += 1
  const d = new Date()
  const s = d.getFullYear().toString().slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) +
    pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds())
  return prefix + '_' + s + '_' + seq + Math.random().toString(36).slice(2, 5)
}
export function pad(n) { return String(n).padStart(2, '0') }
export function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) }
export function todayStr() { return ymd(new Date()) }
export function nowStamp() { const d = new Date(); return ymd(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) }
export function parseDate(s) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s || ''))
  if (!m) return null
  const d = new Date(+m[1], +m[2] - 1, +m[3])
  return isNaN(d) ? null : d
}
export function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x }
export function diffDays(a, b) { // a - b (일)
  const A = new Date(a.getFullYear(), a.getMonth(), a.getDate())
  const B = new Date(b.getFullYear(), b.getMonth(), b.getDate())
  return Math.round((A - B) / 86400000)
}
export const WD = '일월화수목금토'
export function weekdayKo(d) { return WD[d.getDay()] }
export function dateLabel(s) {
  const d = parseDate(s)
  if (!d) return ''
  return (d.getMonth() + 1) + '. ' + d.getDate() + '.(' + weekdayKo(d) + ')'
}
export function ddayText(s) {
  const d = parseDate(s)
  if (!d) return ''
  const n = diffDays(d, new Date())
  if (n === 0) return 'D-DAY'
  return n > 0 ? 'D-' + n : 'D+' + (-n)
}
export function clip(s, n = 60) {
  s = String(s || '').replace(/\s+/g, ' ').trim()
  return s.length <= n ? s : s.slice(0, n - 1) + '…'
}
export function firstLine(s) {
  for (const ln of String(s || '').split('\n')) { if (ln.trim()) return ln.trim() }
  return ''
}
export function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}
export function $(sel, root = document) { return root.querySelector(sel) }
export function $$(sel, root = document) { return Array.from(root.querySelectorAll(sel)) }
export function h(html) {
  const t = document.createElement('template')
  t.innerHTML = html.trim()
  return t.content.firstElementChild
}
export function debounce(fn, ms) {
  let t = null
  return function (...a) { clearTimeout(t); t = setTimeout(() => fn.apply(this, a), ms) }
}

// ---- 화면 알림(토스트) ----
export function toast(msg, ms = 2200) {
  let box = $('#toastBox')
  if (!box) { box = h('<div id="toastBox"></div>'); document.body.appendChild(box) }
  const el = h('<div class="toast"></div>')
  el.textContent = msg
  box.appendChild(el)
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300) }, ms)
}

// ---- 대화상자 ----
// openModal({title, body(Element|html), buttons:[{label, kind, value, onClick}] , wide}) -> Promise(value)
export function openModal(opt) {
  return new Promise(resolve => {
    const wrap = h('<div class="modal-back"><div class="modal' + (opt.wide ? ' wide' : '') + '">' +
      '<div class="modal-head"><b></b><button class="icon-btn" data-x title="닫기">✕</button></div>' +
      '<div class="modal-body"></div><div class="modal-foot"></div></div></div>')
    $('.modal-head b', wrap).textContent = opt.title || ''
    const body = $('.modal-body', wrap)
    if (typeof opt.body === 'string') body.innerHTML = opt.body
    else if (opt.body) body.appendChild(opt.body)
    const foot = $('.modal-foot', wrap)
    let closed = false
    const close = v => {
      if (closed) return
      closed = true
      wrap.remove()
      document.removeEventListener('keydown', onKey)
      resolve(v)
    }
    for (const b of (opt.buttons || [{ label: '닫기', value: null }])) {
      const el = h('<button class="btn ' + (b.kind || '') + '"></button>')
      el.textContent = b.label
      el.onclick = async () => {
        if (b.onClick) {
          const r = await b.onClick(body)
          if (r === false) return
          close(r === undefined ? b.value : r)
        } else close(b.value)
      }
      foot.appendChild(el)
    }
    const onKey = e => { if (e.key === 'Escape') close(null) }
    document.addEventListener('keydown', onKey)
    $('[data-x]', wrap).onclick = () => close(null)
    wrap.addEventListener('mousedown', e => { if (e.target === wrap) close(null) })
    document.body.appendChild(wrap)
    const f = $('input,textarea,select', body)
    if (f && opt.focus !== false) setTimeout(() => f.focus(), 30)
    if (opt.onOpen) opt.onOpen(body, close)
  })
}
export async function confirmBox(msg, okLabel = '확인', danger = false) {
  const v = await openModal({
    title: '확인', body: '<p class="pre">' + esc(msg) + '</p>',
    buttons: [{ label: '취소', value: false }, { label: okLabel, kind: danger ? 'danger' : 'primary', value: true }]
  })
  return !!v
}
export async function promptBox(title, label, value = '') {
  const body = h('<div><label class="lbl"></label><input class="inp" style="width:100%"></div>')
  $('label', body).textContent = label
  $('input', body).value = value
  $('input', body).addEventListener('keydown', e => { if (e.key === 'Enter') $('.modal-foot .primary').click() })
  return openModal({
    title, body,
    buttons: [{ label: '취소', value: null }, { label: '확인', kind: 'primary', onClick: b => $('input', b).value }]
  })
}

// ---- 파일 ----
export function download(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 4000)
}
export function safeName(s) {
  return String(s || '').replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, ' ').trim().slice(0, 90) || '문서'
}
export function extOf(name) { const m = /\.([^.]+)$/.exec(String(name || '')); return m ? m[1].toLowerCase() : '' }
export function baseName(name) { return String(name || '').replace(/\.[^.]+$/, '') }
export function fmtBytes(n) {
  if (n < 1024) return n + 'B'
  if (n < 1024 * 1024) return (n / 1024).toFixed(0) + 'KB'
  return (n / 1024 / 1024).toFixed(1) + 'MB'
}
export function pickFiles(accept = '', multiple = true) {
  return new Promise(resolve => {
    const inp = document.createElement('input')
    inp.type = 'file'
    inp.accept = accept
    inp.multiple = multiple
    inp.onchange = () => resolve(Array.from(inp.files || []))
    inp.click()
  })
}
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch (e) {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch (e2) { ok = false }
    ta.remove()
    return ok
  }
}
// 한글(HWP)에 붙여넣으면 줄·들여쓰기가 유지되도록 HTML 과 일반 글을 함께 복사합니다.
export async function copyRich(text) {
  const html = '<div style="font-family:함초롬바탕;font-size:12pt">' +
    String(text).split('\n').map(l => '<p style="margin:0">' + (esc(l).replace(/^( +)/, m => '&nbsp;'.repeat(m.length)) || '&nbsp;') + '</p>').join('') + '</div>'
  try {
    await navigator.clipboard.write([new ClipboardItem({
      'text/plain': new Blob([text], { type: 'text/plain' }),
      'text/html': new Blob([html], { type: 'text/html' })
    })])
    return true
  } catch (e) { return copyText(text) }
}
export function readAsText(file) { return file.text() }
export function readAsArrayBuffer(file) { return file.arrayBuffer() }
export function readAsDataURL(file) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file) })
}
export function bytesToB64(u8) {
  let s = ''
  const CH = 0x8000
  for (let i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH))
  return btoa(s)
}
// 이미지 파일·Blob 을 긴 변 maxSide 이하 JPEG(또는 PNG) Blob 으로 줄입니다.
export async function shrinkImage(blob, maxSide = 1600, quality = 0.82, keepPng = false) {
  const bmp = await createImageBitmap(blob)
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height))
  const w = Math.max(1, Math.round(bmp.width * k)), hh = Math.max(1, Math.round(bmp.height * k))
  const cv = document.createElement('canvas')
  cv.width = w; cv.height = hh
  const ctx = cv.getContext('2d')
  if (!keepPng) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, hh) }
  ctx.drawImage(bmp, 0, 0, w, hh)
  bmp.close && bmp.close()
  const type = keepPng ? 'image/png' : 'image/jpeg'
  const out = await new Promise(r => cv.toBlob(r, type, quality))
  return { blob: out, w, h: hh, type }
}
