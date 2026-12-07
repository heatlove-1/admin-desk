// 파일 도구: 한글 용량 줄이기 · PDF 변환 · 파일 합치기 · 이미지 줄이기
// 아바타에 파일을 끌어 놓거나 [파일 도구] 화면에서 고른 파일에 쓸 수 있는 작업을 보여 주고 실행합니다.
import { esc, h, $, $$, openModal, download, extOf, baseName, fmtBytes, toast, shrinkImage, pickFiles } from './util.js'
import { compressHwpx, mergeHwpx } from './hwpx.js'
import * as helper from './helper.js'
import { state } from './store.js'

const IMG = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp']
export function ftype(f) {
  const e = extOf(f.name)
  if (e === 'hwp') return 'hwp'
  if (e === 'hwpx') return 'hwpx'
  if (e === 'pdf') return 'pdf'
  if (IMG.includes(e)) return 'img'
  return 'etc'
}
const TYPE_LABEL = { hwp: '한글(HWP)', hwpx: '한글(HWPX)', pdf: 'PDF', img: '이미지', etc: '기타' }

// 고른 파일에 쓸 수 있는 작업 목록
export function actionsFor(files) {
  const ts = files.map(ftype)
  const all = t => ts.every(x => t.includes(x))
  const any = t => ts.some(x => t.includes(x))
  const out = []
  if (any(['hwp', 'hwpx'])) out.push({ key: 'compress', icon: '🗜', label: '한글 파일 용량 줄이기', desc: (state.settings.compressTargetMB ? state.settings.compressTargetMB + 'MB 이하가 될 때까지 사진을 줄입니다' : '문서 속 사진을 줄여 용량을 낮춥니다') + (any(['hwp']) ? ' (HWP는 한글 도우미 필요)' : ''), need: all(['hwp']) })
  if (any(['hwp', 'hwpx']) || any(['img'])) out.push({ key: 'pdf', icon: '📕', label: 'PDF로 변환', desc: any(['hwp', 'hwpx']) ? '한글 파일 → PDF (한글 도우미 필요)' + (any(['img']) ? ', 이미지 → PDF' : '') : '이미지를 PDF로', need: any(['hwp', 'hwpx']) })
  if (files.length >= 2 && all(['pdf', 'img'])) out.push({ key: 'mergePdf', icon: '📎', label: 'PDF 하나로 합치기', desc: 'PDF·이미지를 고른 순서대로 이어 붙입니다' })
  if (files.length >= 2 && all(['hwpx'])) out.push({ key: 'mergeHwpx', icon: '🧩', label: '한글(HWPX) 하나로 합치기', desc: '같은 양식 파일은 바로, 양식이 다르면 한글 도우미로 합칩니다' })
  if (files.length >= 2 && all(['hwp', 'hwpx']) && any(['hwp'])) out.push({ key: 'mergeHwp', icon: '🧩', label: '한글 파일 하나로 합치기', desc: '한글 도우미가 쪽 나눔으로 이어 붙입니다', need: true })
  if (files.length >= 2 && all(['hwp', 'hwpx', 'pdf', 'img']) && any(['hwp', 'hwpx']) && any(['pdf', 'img'])) out.push({ key: 'mergeMixed', icon: '📚', label: '모두 PDF로 바꿔 하나로 합치기', desc: '한글은 PDF로 바꾼 뒤 PDF·이미지와 합칩니다 (한글 도우미 필요)', need: true })
  if (any(['hwp'])) out.push({ key: 'toHwpx', icon: '🔁', label: 'HWP → HWPX 변환', desc: '한글 도우미 필요', need: true })
  if (any(['img'])) out.push({ key: 'imgShrink', icon: '🖼', label: '이미지 용량 줄이기', desc: '긴 변 ' + state.settings.compressMaxSide + 'px · JPG 로 저장' })
  if (any(['hwp', 'hwpx', 'pdf', 'img', 'etc'])) out.push({ key: 'toGongmun', icon: '📄', label: '공문 작성 참고 자료로 보내기', desc: '[공문 작성] 화면의 참고 자료에 넣습니다' })
  if (all(['img'])) out.push({ key: 'toMemo', icon: '📝', label: '메모로 저장', desc: '사진 메모로 등록합니다' })
  return out
}

// 외부에서 등록하는 처리기 (공문 작성·메모)
const hooks = {}
export function registerHook(key, fn) { hooks[key] = fn }

function fileListEl(files, sortable) {
  const box = h('<div class="flist"></div>')
  const draw = () => {
    box.innerHTML = ''
    files.forEach((f, i) => {
      const row = h('<div class="frow"><span class="ftag t-' + ftype(f) + '">' + TYPE_LABEL[ftype(f)] + '</span><span class="fname"></span><span class="fsize">' + fmtBytes(f.size) + '</span>' +
        (sortable ? '<button class="icon-btn" data-up title="위로">▲</button><button class="icon-btn" data-dn title="아래로">▼</button><button class="icon-btn" data-rm title="빼기">✕</button>' : '') + '</div>')
      $('.fname', row).textContent = f.name
      if (sortable) {
        $('[data-up]', row).onclick = () => { if (i > 0) { [files[i - 1], files[i]] = [files[i], files[i - 1]]; draw() } }
        $('[data-dn]', row).onclick = () => { if (i < files.length - 1) { [files[i + 1], files[i]] = [files[i], files[i + 1]]; draw() } }
        $('[data-rm]', row).onclick = () => { files.splice(i, 1); draw() }
      }
      box.appendChild(row)
    })
  }
  draw()
  box.redraw = draw
  return box
}

// 파일을 받으면 작업 선택 창을 엽니다.
export async function openFileActions(inFiles, preset = '') {
  const files = inFiles.slice()
  if (!files.length) return
  const info = await helper.ping()
  const body = h('<div class="fa"></div>')
  body.appendChild(h('<p class="muted small">파일 ' + files.length + '개 · 합칠 때는 아래 순서대로 이어 붙입니다.</p>'))
  const list = fileListEl(files, files.length > 1)
  body.appendChild(list)
  if (files.length > 1) {
    const sortRow = h('<div class="row gap"><button class="btn sm">이름순 정렬</button><button class="btn sm">이름 역순</button></div>')
    const coll = new Intl.Collator('ko', { numeric: true })
    sortRow.children[0].onclick = () => { files.sort((a, b) => coll.compare(a.name, b.name)); list.redraw() }
    sortRow.children[1].onclick = () => { files.sort((a, b) => coll.compare(b.name, a.name)); list.redraw() }
    body.appendChild(sortRow)
  }
  const acts = h('<div class="actgrid"></div>')
  for (const a of actionsFor(files)) {
    const disabled = a.need && !info
    const b = h('<button class="act' + (disabled ? ' dim' : '') + '"><span class="ai">' + a.icon + '</span><b>' + esc(a.label) + '</b><small>' + esc(a.desc) + (disabled ? ' — 도우미가 꺼져 있음' : '') + '</small></button>')
    b.onclick = async () => {
      if (disabled) { showHelperHelp(); return }
      acts.querySelectorAll('button').forEach(x => (x.disabled = true))
      try { await runAction(a.key, files, msg => { prog.textContent = msg }) } catch (e) { console.error(e); prog.textContent = ''; toast(e.message || String(e), 5000) }
      acts.querySelectorAll('button').forEach(x => (x.disabled = false))
    }
    acts.appendChild(b)
  }
  body.appendChild(acts)
  const prog = h('<div class="prog muted"></div>')
  body.appendChild(prog)
  body.appendChild(h('<p class="muted small">' + (info ? '🟢 한글 도우미 연결됨' : '⚪ 한글 도우미 꺼짐 — HWP 처리·PDF 변환은 도우미가 필요합니다. <a href="' + helper.HELPER_EXE_URL + '">⬇ 도우미 받기</a> · <a href="#" data-help>켜는 방법</a>') + '</p>'))
  const help = $('[data-help]', body)
  if (help) help.onclick = e => { e.preventDefault(); showHelperHelp() }
  const p = openModal({ title: '파일로 무엇을 할까요?', body, wide: true, buttons: [{ label: '닫기', value: null }] })
  if (preset) setTimeout(() => { const t = actionsFor(files).findIndex(a => a.key === preset); if (t >= 0) acts.children[t].click() }, 50)
  return p
}
export function showHelperHelp() {
  openModal({ title: '한글 도우미 켜는 방법', body: '<p class="pre">' + esc(helper.HELPER_HELP) + '</p><p class="small muted">도우미 파일: 저장소의 <code>helper/</code> 폴더</p>' })
}

async function outputs(list) {
  // list: [{blob, name}] — 3개 이하는 바로, 그보다 많으면 zip 하나로
  if (list.length <= 3) { list.forEach((o, i) => setTimeout(() => download(o.blob, o.name), i * 400)); return }
  const zip = new window.JSZip()
  const used = new Set()
  for (const o of list) {
    let n = o.name, k = 2
    while (used.has(n)) n = baseName(o.name) + '(' + (k++) + ').' + extOf(o.name)
    used.add(n)
    zip.file(n, o.blob)
  }
  download(await zip.generateAsync({ type: 'blob' }), '변환결과_' + list.length + '개.zip')
}

async function imageToJpegBytes(file) {
  const r = await shrinkImage(file, 2400, 0.9, false)
  return { bytes: new Uint8Array(await r.blob.arrayBuffer()), w: r.w, h: r.h }
}
async function pdfFrom(items) {
  // items: [{kind:'pdf'|'img', file|blob}]
  const { PDFDocument } = window.PDFLib
  const out = await PDFDocument.create()
  for (const it of items) {
    if (it.kind === 'pdf') {
      const src = await PDFDocument.load(await it.file.arrayBuffer(), { ignoreEncryption: true })
      const pages = await out.copyPages(src, src.getPageIndices())
      pages.forEach(p => out.addPage(p))
    } else {
      const { bytes, w, h: hh } = await imageToJpegBytes(it.file)
      const img = await out.embedJpg(bytes)
      const A4 = [595.28, 841.89]
      const land = w > hh
      const [pw, ph] = land ? [A4[1], A4[0]] : A4
      const m = 28
      const k = Math.min((pw - m * 2) / w, (ph - m * 2) / hh)
      const page = out.addPage([pw, ph])
      page.drawImage(img, { x: (pw - w * k) / 2, y: (ph - hh * k) / 2, width: w * k, height: hh * k })
    }
  }
  return new Blob([await out.save()], { type: 'application/pdf' })
}

// 목표 용량(예: 공문 붙임 10MB)에 들어올 때까지 단계를 높여 가며 줄입니다. 원본에서 매번 새로 줄이므로 화질이 겹쳐 나빠지지 않습니다.
const STEPS = [[2000, 0.82, 60], [1600, 0.75, 40], [1400, 0.7, 30], [1200, 0.65, 20], [1000, 0.6, 15], [850, 0.55, 10], [700, 0.5, 8]]
export function targetBytes() { const mb = +state.settings.compressTargetMB || 0; return mb ? mb * 1000 * 1000 * 0.97 : 0 } // 여유 3%
async function shrinkToTarget(buf, label, note, target) {
  const base = { maxSide: state.settings.compressMaxSide || 1600, quality: state.settings.compressQuality || 0.75 }
  if (!target) return compressHwpx(buf, { ...base, onProgress: m => note(label + ' · ' + m) })
  let last = null
  for (let i = 0; i < STEPS.length; i++) {
    const [maxSide, quality, kb] = STEPS[i]
    note(label + ' · ' + (i + 1) + '단계(사진 ' + maxSide + 'px) 줄이는 중…')
    last = await compressHwpx(buf, { maxSide, quality, minBytes: kb * 1024, onProgress: m => note(label + ' · ' + (i + 1) + '단계 ' + m) })
    last.step = i + 1; last.maxSide = maxSide
    if (last.blob.size <= target) return last
  }
  last.missed = true
  return last
}
async function compressOne(f, note) {
  const target = targetBytes()
  if (ftype(f) === 'hwpx') {
    if (target && f.size <= target) return { blob: f, name: f.name, before: f.size, after: f.size, changed: 0, already: true }
    const r = await shrinkToTarget(await f.arrayBuffer(), f.name, note, target)
    return { blob: r.blob, name: baseName(f.name) + '_압축.hwpx', before: f.size, after: r.blob.size, changed: r.changed, step: r.step, maxSide: r.maxSide, missed: r.missed }
  }
  // HWP: 도우미로 HWPX 변환 → 그림 줄이기 → 도우미로 다시 HWP (HWP는 HWPX보다 조금 커질 수 있어 목표를 낮춰 잡습니다)
  if (target && f.size <= target) return { blob: f, name: f.name, before: f.size, after: f.size, changed: 0, already: true }
  note(f.name + ' · HWPX로 바꾸는 중')
  const x = await helper.convert(f, 'hwpx')
  const xb = await x.blob.arrayBuffer()
  let goal = target ? target * 0.92 : 0, r = null, back = null
  for (let tries = 0; tries < 3; tries++) {
    r = await shrinkToTarget(xb, f.name, note, goal)
    note(f.name + ' · 다시 HWP로 저장 중')
    back = await helper.convert(new File([r.blob], baseName(f.name) + '.hwpx'), 'hwp')
    if (!target || back.blob.size <= target || r.missed) break
    goal *= 0.85
  }
  return { blob: back.blob, name: baseName(f.name) + '_압축.hwp', before: f.size, after: back.blob.size, changed: r.changed, step: r.step, maxSide: r.maxSide, missed: target && back.blob.size > target }
}

export async function runAction(key, files, note = () => {}) {
  if (key === 'compress') {
    const outs = [], lines = []
    const on = await helper.ping(true)
    for (const f of files.filter(f => ['hwp', 'hwpx'].includes(ftype(f)))) {
      if (ftype(f) === 'hwp' && !on) { lines.push(f.name + ': 건너뜀 (HWP는 한글 도우미를 켜야 합니다)'); continue }
      const r = await compressOne(f, note)
      const mb = state.settings.compressTargetMB
      if (r.already) { lines.push('✅ ' + f.name + ': 이미 ' + fmtBytes(r.before) + ' — ' + mb + 'MB 이하라 줄이지 않았습니다'); continue }
      lines.push((r.missed ? '⚠ ' : '✅ ') + f.name + ': ' + fmtBytes(r.before) + ' → ' + fmtBytes(r.after) +
        (r.changed ? ' (그림 ' + r.changed + '장' + (r.step ? ', ' + r.step + '단계·사진 ' + r.maxSide + 'px' : '') + ')' : ' (줄일 그림 없음)') +
        (r.missed ? '\n   → 그림을 가장 많이 줄여도 ' + mb + 'MB를 넘습니다. 글·표·붙여 넣은 엑셀 개체가 큰 문서일 수 있어요. 문서를 둘로 나누거나 PDF로 바꿔 보세요.' : ''))
      if (r.after < r.before) outs.push(r)
    }
    note(lines.join('\n'))
    if (outs.length) await outputs(outs); else toast('더 줄일 그림이 없습니다.')
    return
  }
  if (key === 'pdf') {
    const outs = []
    const imgs = files.filter(f => ftype(f) === 'img')
    for (const f of files.filter(f => ['hwp', 'hwpx'].includes(ftype(f)))) {
      note(f.name + ' → PDF 변환 중')
      const r = await helper.convert(f, 'pdf')
      outs.push({ blob: r.blob, name: baseName(f.name) + '.pdf' })
    }
    if (imgs.length) {
      note('이미지 → PDF')
      outs.push({ blob: await pdfFrom(imgs.map(file => ({ kind: 'img', file }))), name: imgs.length === 1 ? baseName(imgs[0].name) + '.pdf' : '이미지_' + imgs.length + '장.pdf' })
    }
    note('완료: ' + outs.length + '개')
    await outputs(outs)
    return
  }
  if (key === 'mergePdf') {
    note('합치는 중…')
    const blob = await pdfFrom(files.map(file => ({ kind: ftype(file) === 'pdf' ? 'pdf' : 'img', file })))
    note('완료: ' + fmtBytes(blob.size))
    download(blob, '합친문서_' + files.length + '개.pdf')
    return
  }
  if (key === 'mergeHwpx') {
    note('합치는 중…')
    const bufs = []
    for (const f of files) bufs.push({ name: f.name, buf: await f.arrayBuffer() })
    const r = await mergeHwpx(bufs, note)
    if (!r.sameStyle) {
      const info = await helper.ping(true)
      if (info) {
        note('양식이 다른 파일이 있어 한글 도우미로 합칩니다…')
        const m = await helper.merge(files, 'hwpx', note)
        download(m.blob, '합친문서_' + files.length + '개.hwpx')
        note('완료 (한글로 합침)')
        return
      }
      note('⚠ 양식(글자·문단 모양)이 첫 파일과 다른 파일이 있습니다: ' + r.warn.slice(0, 5).join(', ') + (r.warn.length > 5 ? ' 외' : '') +
        '\n그 파일의 글꼴·문단 모양이 달라 보일 수 있습니다. 정확히 합치려면 한글 도우미를 켜고 다시 하세요.')
    } else note('완료: ' + fmtBytes(r.blob.size) + ' (같은 양식 ' + files.length + '개)')
    download(r.blob, '합친문서_' + files.length + '개.hwpx')
    return
  }
  if (key === 'mergeHwp') {
    const to = await chooseOut(['hwp', 'hwpx', 'pdf'])
    if (!to) return
    const r = await helper.merge(files, to, note)
    note('완료')
    download(r.blob, '합친문서_' + files.length + '개.' + to)
    return
  }
  if (key === 'mergeMixed') {
    const items = []
    for (const f of files) {
      const t = ftype(f)
      if (t === 'hwp' || t === 'hwpx') { note(f.name + ' → PDF'); const r = await helper.convert(f, 'pdf'); items.push({ kind: 'pdf', file: new File([r.blob], baseName(f.name) + '.pdf') }) } else items.push({ kind: t === 'pdf' ? 'pdf' : 'img', file: f })
    }
    note('PDF 합치는 중…')
    download(await pdfFrom(items), '합친문서_' + files.length + '개.pdf')
    note('완료')
    return
  }
  if (key === 'toHwpx') {
    const outs = []
    for (const f of files.filter(f => ftype(f) === 'hwp')) { note(f.name + ' → HWPX'); const r = await helper.convert(f, 'hwpx'); outs.push({ blob: r.blob, name: baseName(f.name) + '.hwpx' }) }
    note('완료: ' + outs.length + '개')
    await outputs(outs)
    return
  }
  if (key === 'imgShrink') {
    const outs = [], lines = []
    for (const f of files.filter(f => ftype(f) === 'img')) {
      const r = await shrinkImage(f, state.settings.compressMaxSide || 1600, state.settings.compressQuality || 0.75, false)
      lines.push(f.name + ': ' + fmtBytes(f.size) + ' → ' + fmtBytes(r.blob.size))
      outs.push({ blob: r.blob, name: baseName(f.name) + '_줄임.jpg' })
    }
    note(lines.join('\n'))
    await outputs(outs)
    return
  }
  if (key === 'toGongmun' && hooks.toGongmun) { await hooks.toGongmun(files); return }
  if (key === 'toMemo' && hooks.toMemo) { await hooks.toMemo(files); return }
}

function chooseOut(opts) {
  const body = h('<div class="row gap"></div>')
  return openModal({
    title: '어떤 형식으로 저장할까요?', body,
    buttons: opts.map(o => ({ label: o.toUpperCase(), kind: o === 'hwp' ? 'primary' : '', value: o })).concat([{ label: '취소', value: null }])
  })
}

// ---------------- [파일 도구] 화면 ----------------
export function renderFileTools(root) {
  root.innerHTML = ''
  const el = h(`<div class="page">
    <div class="page-head"><h2>🧰 파일 도구</h2><p class="muted">한글 용량 줄이기 · PDF 변환 · 파일 합치기. 화면 오른쪽 아래 아바타에 파일을 끌어 놓아도 됩니다.</p></div>
    <div class="drop big" tabindex="0"><div class="drop-icon">📂</div><b>여기에 파일을 끌어 놓거나 눌러서 고르세요</b><span class="muted small">HWP · HWPX · PDF · 이미지 (여러 개 가능)</span></div>
    <div class="grid3">
      <div class="card"><h3>🗜 한글 용량 줄이기</h3><p class="muted small">문서 속 사진만 줄이고 글·표·서식은 그대로 둡니다. <b>목표 용량</b>을 정하면 그 안에 들어올 때까지 단계적으로 더 줄입니다. HWPX는 브라우저에서 바로, HWP는 한글 도우미를 거칩니다.</p>
        <label class="lbl">목표 용량</label><select class="inp" data-target><option value="10">10MB 이하 (공문 붙임)</option><option value="5">5MB 이하</option><option value="3">3MB 이하</option><option value="0">목표 없음 — 아래 설정대로 한 번</option></select>
        <div data-manual><p class="muted small">목표 없음일 때: 사진 긴 변 <b data-ms></b>px</p>
        <label class="lbl">사진 최대 크기</label><select class="inp" data-maxside><option>1200</option><option>1600</option><option>2000</option><option>2400</option></select>
        <label class="lbl">사진 품질</label><select class="inp" data-q><option value="0.6">보통(작게)</option><option value="0.75">좋음</option><option value="0.85">아주 좋음</option></select></div></div>
      <div class="card"><h3>📕 PDF 변환</h3><p class="muted small">한글(HWP·HWPX) → PDF는 내 PC의 한글이 변환합니다(한글 도우미). 이미지 → PDF는 브라우저에서 바로 만듭니다.</p></div>
      <div class="card"><h3>🧩 파일 합치기</h3><p class="muted small">PDF·이미지 → PDF 하나. 같은 양식으로 만든 HWPX 여러 개(정산보고서 등)는 브라우저에서 바로 합치고, HWP나 양식이 다른 파일은 한글 도우미가 쪽 나눔으로 이어 붙입니다.</p></div>
    </div>
    <div class="card"><h3>🔌 한글 도우미 <span data-st class="pill">확인 중…</span></h3>
      <p class="muted small pre">${esc(helper.HELPER_HELP)}</p>
      <div class="row gap wrap"><a class="btn primary" data-dl href="${helper.HELPER_EXE_URL}">⬇ 한글 도우미 받기 (Windows)</a><button class="btn" data-recheck>다시 확인</button>
        <button class="btn" data-auto hidden></button><button class="btn ghost" data-quit hidden>도우미 끄기</button>
        <span class="grow"></span><label class="lbl inline">포트</label><input class="inp" style="width:90px" data-port></div>
    </div>
  </div>`)
  root.appendChild(el)
  $('[data-ms]', el).textContent = state.settings.compressMaxSide
  const ms = $('[data-maxside]', el); ms.value = String(state.settings.compressMaxSide)
  ms.onchange = () => { state.settings.compressMaxSide = +ms.value; $('[data-ms]', el).textContent = ms.value; import('./store.js').then(s => s.save('settings')) }
  const q = $('[data-q]', el); q.value = String(state.settings.compressQuality)
  q.onchange = () => { state.settings.compressQuality = +q.value; import('./store.js').then(s => s.save('settings')) }
  const tg = $('[data-target]', el); tg.value = String(state.settings.compressTargetMB ?? 10)
  const man = $('[data-manual]', el); man.hidden = +tg.value > 0
  tg.onchange = () => { state.settings.compressTargetMB = +tg.value; man.hidden = +tg.value > 0; import('./store.js').then(s => s.save('settings')) }
  const port = $('[data-port]', el); port.value = state.settings.helperPort
  port.onchange = () => { state.settings.helperPort = +port.value || 8765; import('./store.js').then(s => s.save('settings')); check() }
  const drop = $('.drop', el)
  drop.onclick = async () => { const f = await pickFiles(); if (f.length) openFileActions(f) }
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over') })
  drop.addEventListener('dragleave', () => drop.classList.remove('over'))
  drop.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); drop.classList.remove('over'); const f = Array.from(e.dataTransfer.files || []); if (f.length) openFileActions(f) })
  const st = $('[data-st]', el)
  const check = async () => {
    st.textContent = '확인 중…'
    const i = await helper.ping(true)
    st.textContent = i ? '연결됨 (v' + i.version + (i.pywin32 ? '' : ', pywin32 없음') + ')' : '꺼짐'
    st.className = 'pill ' + (i ? 'ok' : 'off')
    const au = $('[data-auto]', el), qt = $('[data-quit]', el)
    au.hidden = qt.hidden = !i
    $('[data-dl]', el).classList.toggle('primary', !i)
    if (i) {
      au.textContent = i.autostart ? '✅ 켤 때 자동 실행 중 (끄기)' : '컴퓨터 켤 때 자동 실행 켜기'
      au.onclick = async () => { try { await helper.setAutostart(!i.autostart); toast(i.autostart ? '자동 실행을 껐습니다.' : '다음부터 컴퓨터를 켜면 도우미도 같이 켜집니다.'); check() } catch (e) { toast(e.message, 5000) } }
      qt.onclick = async () => { await helper.quit(); toast('도우미를 껐습니다.'); setTimeout(check, 800) }
    }
  }
  $('[data-recheck]', el).onclick = check
  check()
  void $$
}
