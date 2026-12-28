// 상장 자동 발급 시스템(웹) — 화면 동작. 명단은 어디에도 저장·전송하지 않고, 설정·직인·글꼴만 이 브라우저에 보관합니다.
(function () {
'use strict'
const W = window.Award, $ = id => document.getElementById(id), MARK = '★ '
const KEY = 'smartvibe.award.settings'
const CLASS_TITLES = ['학급상', '즐거운 학교상', '칭찬상', '친구사랑상', '성실상', '배려상', '봉사상', '독서왕상', '발표왕상', '스포츠맨십상']
const TH = { no: ['등록번호', 104], kind: ['종류(개별)', 104], title: ['상장이름(개별)', 124], grade: ['학년', 56], cls: ['반', 56], name: ['성명', 96], org: ['소속', 130],
  pos: ['직위', 80], part1: ['부문1(왼쪽)', 120], part2: ['부문2(왼쪽)', 96], body: ['수상내용(개별)', 240], date: ['날짜(개별)', 110] }
const COLKEYS = W.COLS.map(c => c[1])
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')

/* ── 보관 ── */
let st = {}
try { st = JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { st = {} }
const idb = (mode, fn) => new Promise((ok, no) => {
  const q = indexedDB.open('smartvibe-award', 1)
  q.onupgradeneeded = () => q.result.createObjectStore('files')
  q.onerror = () => no(q.error)
  q.onsuccess = () => {
    const t = q.result.transaction('files', mode), r = fn(t.objectStore('files'))
    t.oncomplete = () => { q.result.close(); ok(r.result) }; t.onerror = t.onabort = () => { q.result.close(); no(t.error) }
  }
})
const fileGet = k => idb('readonly', s => s.get(k)).catch(() => undefined)
const filePut = (k, v) => idb('readwrite', s => s.put(v, k)).catch(() => toast('브라우저 저장 공간을 쓸 수 없어 다음에 다시 선택해야 합니다.'))
const fileDel = k => idb('readwrite', s => s.delete(k)).catch(() => {})

/* ── 상태 ── */
const str = (v, d) => typeof v === 'string' ? v : d
const num = (v, d) => typeof v === 'number' && isFinite(v) ? v : d
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}
let custom, layouts, memory, group = 'school', layoutName, lay, sealSt, records = [], cur = 0, dirty = false, noRule, F = null, fontKey
const checked = new Set(), sealImg = { school: null, class: null }
const DEF = { school: ['OO초등학교장', '000'], class: ['OO초등학교 0학년 0반 담임', '000'] }

function readSettings () {
  custom = {}; layouts = {}
  for (const [k, v] of Object.entries(obj(st.custom_templates))) if (W.KINDS[k]) custom[k] = Object.fromEntries(Object.entries(obj(v)).map(([a, b]) => [a, String(b)]))
  for (const [k, v] of Object.entries(obj(st.custom_layouts))) layouts[k] = W.normalizeLayout(v)
  memory = { school: [str(st.org_school, DEF.school[0]), str(st.head_school, DEF.school[1])], class: [str(st.org_class, DEF.class[0]), str(st.head_class, DEF.class[1])] }
  layoutName = str(st.layout_name, W.LAYOUT_FIRST)
  if (!layoutSrc(layoutName)) layoutName = W.LAYOUT_FIRST
  lay = W.normalizeLayout(st.layout, layoutSrc(layoutName))
  const s = obj(st.seal)
  sealSt = { school: !!(s.school && s.school.on), class: !!(s.class && s.class.on), size: num(s.size, 26), dx: num(s.dx, 0), dy: num(s.dy, 0) }
}
const layoutSrc = n => n.startsWith(MARK) ? layouts[n.slice(MARK.length)] : W.PRESETS[n]
const isClass = () => !!W.KINDS[$('kind').value].custom_title

function settingsNow () {
  memory[group] = [$('org').value, $('head').value]
  return { kind: $('kind').value, org_school: memory.school[0], head_school: memory.school[1], org_class: memory.class[0], head_class: memory.class[1],
    class_title: $('title').value.trim() || '학급상', web_font: fontKey, align: $('align').value, dx: nval('dx'), dy: nval('dy'), prefix: $('prefix').value,
    custom_templates: custom, layout_name: layoutName, layout: lay, custom_layouts: layouts,
    seal: { school: { on: sealSt.school }, class: { on: sealSt.class }, size: nval('sSize'), dx: nval('sDx'), dy: nval('sDy') } }
}
function persist () { st = settingsNow(); try { localStorage.setItem(KEY, JSON.stringify(st)) } catch (e) {} }

/* ── 알림창 ── */
let toastT
function toast (m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4200) }
/* buttons: [[글자, 값], …] 첫 번째가 주 단추. 값을 돌려줍니다(닫으면 null). */
function ask (title, html, buttons = [['확인', true]], onOpen, onPick) {
  return new Promise(ok => {
    const d = $('dlg'); let res = null
    d.innerHTML = `<h3>${esc(title)}</h3>${html}<div class="btns"></div>`
    buttons.slice().reverse().forEach(([t, v]) => {
      const b = document.createElement('button')
      b.textContent = t; if (t === buttons[0][0]) b.className = 'ok'
      b.onclick = () => { if (onPick) onPick(v); res = v; d.close() }
      d.querySelector('.btns').append(b)
    })
    d.onclose = () => ok(res)
    d.showModal(); (d.querySelector('input,textarea') || d.querySelector('.ok')).focus()
    if (onOpen) onOpen(d)
  })
}
const say = (t, m) => ask(t, `<p>${esc(m)}</p>`)
async function askText (title, msg, value) {
  let v = value || ''
  const ok = await ask(title, `<p>${esc(msg)}</p><input class="full">`, [['저장', true], ['취소', null]], d => {
    const i = d.querySelector('input'); i.value = v; i.oninput = () => { v = i.value }
    i.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); d.querySelector('.ok').click() } }
  })
  return ok ? v.trim() : ''
}

/* ── 숫자 칸 ── */
function nval (id) { const e = $(id), v = parseFloat(e.value); return isFinite(v) ? Math.min(+e.max, Math.max(+e.min, v)) : (id === 'start' ? 1 : id === 'sSize' ? 26 : 0) }
const shown = (v, dec) => String(+v.toFixed(dec))

/* ── 1. 공통 내용 ── */
function common () {
  const d = W.parseDate($('date').value) || today()
  return { kind: $('kind').value, title: $('title').value.trim(), body: $('body').value, date_text: d.join('.'), org: $('org').value.trim(), head: $('head').value.trim() }
}
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()] }
const stamp = () => { const d = today(); return d[0] + W.pad(d[1], 2) + W.pad(d[2], 2) }
const cert = i => W.resolveCert(records[i], common())
function onKind () {
  const g = isClass() ? 'class' : 'school'
  document.querySelectorAll('.onlyClass').forEach(e => { e.hidden = g !== 'class' })
  if (g !== group) { memory[group] = [$('org').value, $('head').value]; group = g }
  ;[$('org').value, $('head').value] = memory[group]
  syncSeal(); fillTpl(); $('tpl').selectedIndex = 1; onTpl()
}
function fillTpl () {
  const k = $('kind').value
  $('tpl').innerHTML = ['(직접 입력)', ...Object.keys(W.KINDS[k].templates), ...Object.keys(custom[k] || {}).map(n => MARK + n)].map(n => `<option>${esc(n)}</option>`).join('')
}
function onTpl () {
  const k = $('kind').value, n = $('tpl').value
  const t = n.startsWith(MARK) ? (custom[k] || {})[n.slice(MARK.length)] : W.KINDS[k].templates[n]
  if (t) $('body').value = t
  preview()
}
async function saveTpl () {
  const body = $('body').value.trim(), k = $('kind').value
  if (!body) return say('틀 저장', '저장할 수상내용을 먼저 입력해 주세요.')
  const n = await askText('내 문구 틀 저장', `'${k}' 틀 이름을 입력하세요.`)
  if (!n) return
  ;(custom[k] = custom[k] || {})[n] = body
  persist(); fillTpl(); $('tpl').value = MARK + n; toast(`'${n}' 틀을 저장했습니다.`)
}
async function delTpl () {
  const n = $('tpl').value
  if (!n.startsWith(MARK)) return say('틀 삭제', "★ 표시가 붙은 '내 틀'만 삭제할 수 있습니다.")
  if (await ask('틀 삭제', `<p>'${esc(n.slice(2))}' 틀을 삭제할까요?</p>`, [['삭제', true], ['취소', null]])) { delete custom[$('kind').value][n.slice(MARK.length)]; persist(); fillTpl() }
}

/* ── 등록번호 ── */
function prefix () {
  const [y, m] = W.parseDate($('date').value) || today()
  return $('prefix').value.trim().replace(/\{연도\}|\{년도\}/g, y).replace(/\{학년도\}/g, m >= 3 ? y : y - 1)
}
const mkNo = (p, n) => p + W.pad(n, 3)
const autoNo = i => mkNo(prefix(), Math.trunc(nval('start')) + i)
const noHint = () => { $('noHint').textContent = `{연도}는 위 날짜의 연도로 자동으로 바뀝니다({학년도}도 가능). 지금 설정으로는 '제${autoNo(0)}호'부터 매깁니다.` }
function onNoRule () {
  const p = prefix(), s = Math.trunc(nval('start')), [op, os] = noRule || [p, s]
  if (p !== op || s !== os) records.forEach((r, i) => { if (!r.no || r.no === mkNo(op, os + i)) r.no = mkNo(p, s + i) })
  noRule = [p, s]; noHint(); table()
}
function fillNos () {
  const used = new Set(records.map(r => r.no).filter(Boolean)), p = prefix(), s = Math.trunc(nval('start'))
  records.forEach((r, i) => { if (r.no) return; let n = s + i; while (used.has(mkNo(p, n))) n++; r.no = mkNo(p, n); used.add(r.no) })
}

/* ── 2. 명단 표 ── */
$('tbl').tHead.innerHTML = '<tr><th><label class="check" title="모두 체크"><input type="checkbox" id="chkAll" aria-label="모두 체크"></label></th>' + COLKEYS.map(k => `<th style="min-width:${TH[k][1]}px">${TH[k][0]}</th>`).join('') + '</tr>'
function table (row) {
  if (row !== undefined) cur = row
  cur = Math.max(0, Math.min(cur, records.length - 1))
  const kinds = ['', ...Object.keys(W.KINDS)]
  $('tbl').tBodies[0].innerHTML = records.map((r, i) => `<tr data-i="${i}"><td><label><input type="checkbox" aria-label="${i + 1}번 체크"${checked.has(r) ? ' checked' : ''}>${i + 1}</label></td>` + COLKEYS.map(k => k === 'kind'
    ? `<td><select data-k="kind" aria-label="종류">${kinds.map(n => `<option${n === r.kind ? ' selected' : ''}>${n}</option>`).join('')}</select></td>`
    : `<td><input size="1" data-k="${k}" aria-label="${TH[k][0]}" value="${esc(r[k])}"></td>`).join('') + '</tr>').join('')
  mark(); preview()
}
function mark () {
  document.querySelectorAll('#tbl tbody tr').forEach((tr, i) => tr.classList.toggle('cur', i === cur))
  const n = records.filter(r => r.name && r.name !== '000').length, c = records.filter(r => checked.has(r)).length
  $('count').textContent = `${n}명` + (c ? ` · ${c}명 체크` : '')
  $('chkAll').checked = c > 0 && c === records.length
}
$('tbl').addEventListener('focusin', e => { const tr = e.target.closest('tbody tr'); if (tr && +tr.dataset.i !== cur) { cur = +tr.dataset.i; mark(); preview() } })
$('tbl').addEventListener('input', e => { const k = e.target.dataset.k; if (k) { records[+e.target.closest('tr').dataset.i][k] = e.target.value.trim(); dirty = true; mark(); preview() } })
$('tbl').addEventListener('change', e => {
  if (e.target.type !== 'checkbox') return
  const list = e.target.id === 'chkAll' ? records : [records[+e.target.closest('tr').dataset.i]]
  list.forEach(r => e.target.checked ? checked.add(r) : checked.delete(r))
  if (e.target.id === 'chkAll') table(); else mark()
})
/* 엑셀에서 여러 칸을 복사해 표에 바로 붙여넣기 */
$('tbl').addEventListener('paste', e => {
  const k = e.target.dataset.k, t = e.clipboardData.getData('text')
  if (!k || !/[\t\n]/.test(t.replace(/\r?\n$/, ''))) return
  e.preventDefault()
  const i0 = +e.target.closest('tr').dataset.i, c0 = COLKEYS.indexOf(k)
  t.replace(/\r?\n$/, '').split(/\r?\n/).forEach((line, a) => {
    if (!records[i0 + a]) records.push(W.newRecord())
    line.split('\t').forEach((v, b) => { const key = COLKEYS[c0 + b]; v = W.clean(v); if (key && (key !== 'kind' || !v || W.KINDS[v])) records[i0 + a][key] = v })
  })
  fillNos(); dirty = true; table(i0)
})
$('tbl').addEventListener('keydown', e => {
  if (!e.target.dataset.k || e.isComposing || e.target.tagName === 'SELECT') return
  const step = e.key === 'Enter' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
  const tr = step && $('tbl').tBodies[0].rows[+e.target.closest('tr').dataset.i + step]
  if (tr) { e.preventDefault(); tr.querySelector(`[data-k="${e.target.dataset.k}"]`).focus() }
})
function delRows () {
  const del = records.filter(r => checked.has(r)); const list = del.length ? del : [records[cur]]
  const backup = records.slice(), at = records.indexOf(list[0])
  records = records.filter(r => !list.includes(r)); list.forEach(r => checked.delete(r))
  if (!records.length) records = [W.newRecord({ no: autoNo(0) })]
  dirty = true; table(Math.max(0, at - 1))
  toast(`${list.length}행을 지웠습니다. (Ctrl+Z로 되돌리기)`); undo = () => { records = backup; table(at) }
}
let undo = null
document.addEventListener('keydown', e => { if (undo && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); undo(); undo = null; toast('되돌렸습니다.') } })
const onlySample = () => records.length === 1 && ['', '000'].includes(records[0].name) && !records[0].org
async function pasteNames () {
  const v = { t: '', g: '', c: '' }
  const ok = await ask('명단 붙여넣기', `<p>한 줄에 한 명씩 붙여넣으세요. 엑셀·한글·메모장에서 복사해도 됩니다.</p>
    <textarea rows="9" placeholder="홍길동&#10;5  3  홍길동        (학년 반 이름)&#10;5  3  12  홍길동   (학년 반 번호 이름)"></textarea>
    <div class="line"><span class="in">학년·반이 없는 줄에는</span><input aria-label="학년" style="width:64px"><span class="in">학년</span><input aria-label="반" style="width:64px"><span class="in">반</span></div>`,
  [['추가', true], ['취소', null]], d => { const [g, c] = d.querySelectorAll('input'); d.oninput = () => { v.t = d.querySelector('textarea').value; v.g = g.value.replace(/\D/g, ''); v.c = c.value.replace(/\D/g, '') } })
  $('dlg').oninput = null
  if (!ok) return
  const add = W.parsePastedNames(v.t).map(p => { const r = W.newRecord({ grade: p.grade || v.g, cls: p.cls || v.c, name: p.name }); if (p.num) r.extra['번호'] = p.num; return r })
  if (!add.length) return toast('붙여넣은 명단에서 이름을 찾지 못했습니다.')
  records = (onlySample() ? [] : records).concat(add); fillNos(); dirty = true; table(0); toast(`${add.length}명을 추가했습니다.`)
}

/* ── 엑셀 ── */
const libs = {}
const lib = (src, name) => libs[src] || (libs[src] = new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = 'vendor/' + src
  s.onload = () => ok(window[name]); s.onerror = () => { delete libs[src]; s.remove(); no(new Error('필요한 파일을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.')) }
  document.head.append(s)
}))
function pick (accept, fn) { const f = $('file'); f.accept = accept; f.value = ''; f.onchange = () => f.files[0] && fn(f.files[0]); f.click() }
async function loadExcel (file) {
  try {
    const X = await lib('xlsx.full.min.js', 'XLSX'), wb = X.read(await file.arrayBuffer(), { cellNF: true, cellText: true })
    let recs = []
    for (const n of wb.SheetNames) {
      const ws = wb.Sheets[n]; if (!ws || !ws['!ref']) continue
      const g = X.utils.decode_range(ws['!ref']), rows = []
      for (let r = 0; r <= Math.min(g.e.r, 20000); r++) {
        const row = []
        for (let c = 0; c <= Math.min(g.e.c, 200); c++) {
          const x = ws[X.utils.encode_cell({ r, c })]
          if (!x || x.v === undefined || x.t === 'e') { row.push(''); continue }
          if (x.t === 'n' && x.z && X.SSF.is_date(x.z)) { const d = X.SSF.parse_date_code(x.v, { date1904: !!(wb.Workbook && wb.Workbook.WBProps && wb.Workbook.WBProps.date1904) }); row.push(`${d.y}.${W.pad(d.m, 2)}.${W.pad(d.d, 2)}`) } else row.push(x.t === 'b' ? (x.v ? 'TRUE' : 'FALSE') : x.v)
        }
        rows.push(row)
      }
      recs = recs.concat(W.recordsFromRows(rows))
    }
    if (!recs.length) return say('엑셀 불러오기', "'성명' 열이 있는 시트에서 발급 대상을 찾지 못했습니다.\n[엑셀 양식 받기]로 받은 양식을 참고해 주세요.")
    let how = 'new'
    if (dirty && !onlySample()) how = await ask('엑셀 불러오기', `<p>${recs.length}명을 불러왔습니다. 지금 목록은 어떻게 할까요?</p>`, [['목록 바꾸기', 'new'], ['뒤에 추가', 'add'], ['취소', null]])
    if (!how) return
    if (how === 'new') checked.clear()
    records = (how === 'add' ? records : []).concat(recs); fillNos(); dirty = true; table(0); toast(`${recs.length}명을 불러왔습니다.`)
  } catch (e) { say('엑셀 불러오기 실패', '파일을 읽지 못했습니다. 암호가 걸린 파일이면 암호를 푼 뒤 다시 불러와 주세요.\n(' + e.message + ')') }
}
async function makeXlsx (sheets, name) {
  const X = await lib('exceljs.min.js', 'ExcelJS'), wb = new X.Workbook(), side = { style: 'thin', color: { argb: 'FF9AA3B5' } }
  for (const s of sheets) {
    const ws = wb.addWorksheet(s.name, { views: [{ state: 'frozen', ySplit: 1 }], pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 } })
    ws.addRow(s.head); s.rows.forEach(r => ws.addRow(r))
    s.widths.forEach((w, i) => { ws.getColumn(i + 1).width = w; ws.getColumn(i + 1).numFmt = '@' })
    ws.eachRow((row, i) => { for (let c = 1; c <= s.head.length; c++) {
      const x = row.getCell(c)
      x.border = { top: side, left: side, bottom: side, right: side }; x.alignment = { vertical: 'middle', wrapText: true, horizontal: i === 1 ? 'center' : undefined }
      if (i === 1) { x.font = { bold: true }; x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEF1F8' } } }
    } })
  }
  save(new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), name)
}
const WID = [14, 10, 18, 8, 8, 12, 20, 12, 18, 12, 60, 14]
function saveList () {
  const ex = []; records.forEach(r => Object.keys(r.extra).forEach(k => { if (!ex.includes(k)) ex.push(k) }))
  return makeXlsx([{ name: '명단', head: W.COLS.map(c => c[0]).concat(ex), widths: WID.concat(ex.map(() => 12)), rows: records.map(r => COLKEYS.map(k => r[k]).concat(ex.map(k => r.extra[k] || ''))) }], `상장 명단 ${stamp()}.xlsx`)
    .then(() => { dirty = false; toast('명단을 저장했습니다. 다음에 [엑셀 불러오기]로 이어서 쓸 수 있습니다.') })
}
function saveForm () {
  const b = (o, s = '') => o === undefined ? s : o
  const row = o => ['등록번호', '종류', '상장이름', '학년', '반', '번호', '성명', '소속', '직위', '부문1', '부문2', '수상내용', '날짜'].map(k => b(o[k]))
  const y = today()[0]
  return makeXlsx([{ name: '명단', head: ['등록번호', '종류', '상장이름', '학년', '반', '번호', '성명', '소속', '직위', '부문1', '부문2', '수상내용', '날짜'], widths: [14, 10, 18, 8, 8, 8, 12, 20, 12, 18, 12, 60, 14], rows: [
    row({ 종류: '상장', 학년: '3', 반: '2', 번호: '7', 성명: '홍길동', 부문1: '과학탐구대회', 부문2: '금 상' }),
    row({ 종류: '상장', 학년: '1', 반: '5', 번호: '12', 성명: '김영희', 부문1: '과학탐구대회', 부문2: '은 상' }),
    row({ 학년: '2', 반: '1', 번호: '3', 성명: '이철수', 수상내용: '위 학생은 {학년도}학년도 교내 체육대회에서 최우수 성적을 거두었으므로 이 상장을 주어 칭찬합니다.', 날짜: `${y}.10.15` }),
    row({ 종류: '학급상', 상장이름: '즐거운 학교상', 학년: '5', 반: '3', 번호: '4', 성명: '김민수', 수상내용: '위 어린이는 친구들과 즐겁게 운동하며 올바른 스포츠맨십을 기르기 위해 항상 노력하기에 이 상장을 주어 칭찬합니다.' })] },
  { name: '안내', head: ['열 이름', '설명'], widths: [16, 90], rows: [
    ['성명', "필수. 이 열이 있는 시트만 명단으로 읽습니다. ('이름'도 가능)"], ['등록번호', '비우면 화면의 등록번호 설정으로 채워집니다.'],
    ['종류', '표창장 / 상장 / 학급상 / 임명장 / 수료증 / 이수증. 비우면 화면에서 선택한 종류.'], ['상장이름', "종류가 '학급상'일 때 상장 제목으로 인쇄됩니다. 예) 즐거운 학교상"],
    ['학년, 반', "'제 3 학년 2 반'으로 인쇄됩니다."], ['소속, 직위', "교직원 표창처럼 '부산초등학교 / 교사 홍 길 동' 형태로 인쇄할 때 사용."],
    ['부문1, 부문2', '선택. 인적사항 왼쪽에 2줄로 인쇄 (예: 과학탐구대회 / 금 상).'], ['수상내용', '비우면 화면의 공통 수상내용 사용. 입력하면 그 사람만 개별 문구로 인쇄.'],
    ['날짜', '비우면 화면의 날짜 사용. 예) 2026.10.15'], ['그 밖의 열', '번호, 등급 등 자유롭게 추가 가능. 수상내용에 {등급}처럼 쓰면 열 값으로 바뀝니다.'],
    ['자동 치환', '{학년도} {연도} {성명} {학년} {반} {소속} {직위}를 수상내용에 쓸 수 있습니다.']] }], '상장 명단 양식.xlsx').then(() => toast('엑셀 양식을 내려받았습니다. 예시 줄은 지우고 쓰세요.'))
}
function saveLedger () {
  const rows = targets().map(i => { const c = cert(i); return [c.no, c.title, [c.part1, c.part2].filter(Boolean).join(' '), [c.line1, c.pos, c.name].filter(Boolean).join(' '), c.body,
    c.ymd ? `${c.ymd[0]}.${W.pad(c.ymd[1], 2)}.${W.pad(c.ymd[2], 2)}` : c.date_raw, `${c.org} ${c.head}`.trim(), ''] })
  return makeXlsx([{ name: '발급 대장', head: ['등록번호', '상장 종류', '부문', '수상자', '수상내용', '수여일', '수여기관', '수령 확인'], widths: [14, 14, 18, 26, 70, 12, 26, 12], rows }], `상장 발급 대장 ${stamp()}.xlsx`).then(() => toast(`발급 대장 ${rows.length}건을 저장했습니다.`))
}
function save (blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}

/* ── 3. 용지 ── */
function fillLayouts () {
  $('layout').innerHTML = [...Object.keys(W.PRESETS), ...Object.keys(layouts).map(n => MARK + n)].map(n => `<option>${esc(n)}</option>`).join('')
  $('layout').value = layoutName
}
function syncLayout (from) {
  const set = (id, v) => { if ($(id) !== from) $(id).value = v }
  set('blank', shown(lay.org.left, 1)); set('qHead', shown(lay.head.size, 1)); set('qOrg', shown(lay.org.size, 1)); set('qCs', shown(lay.org.cs * 100, 0))
  $('btnLayout').textContent = '글자 크기·위치 세부 설정' + (JSON.stringify(lay) !== JSON.stringify(layoutSrc(layoutName)) ? ' (수정됨)' : '')
  document.querySelectorAll('#detail [data-r]').forEach(e => {
    if (e === from) return
    const v = e.dataset.f ? lay[e.dataset.r][e.dataset.f] : lay[e.dataset.r]
    if (e.type === 'checkbox') e.checked = v; else if (e.tagName === 'SELECT') e.value = v; else e.value = shown(v * e.dataset.m, +e.dataset.d)
  })
  preview()
}
function resetLayout () { lay = W.clone(layoutSrc(layoutName)); syncLayout() }
const quick = (id, r, f, m) => $(id).addEventListener('input', e => { if (e.target.value === '') return; lay[r][f] = nval(id) / m; syncLayout(e.target) })
quick('blank', 'org', 'left', 1); quick('qHead', 'head', 'size', 1); quick('qOrg', 'org', 'size', 1); quick('qCs', 'org', 'cs', 100)
const ROWS = [['no', '등록번호'], ['title', '제목'], ['person', '인적사항', '본 화면에서'], ['body', '수상내용', '양쪽 맞춤'], ['date', '날짜'], ['org', '수여기관'], ['head', '기관장 성명', '수여기관 뒤']]
const FIELDS = [['size', '글자 크기<br>(pt)', 8, 90, .5, 1, 1], ['hs', '장평<br>(%)', 50, 150, 1, 0, 100], ['cs', '자간<br>(%)', -30, 50, 1, 0, 100], ['top', '위에서<br>(mm)', 0, 290, .5, 1, 1], ['left', '왼쪽 비움<br>(mm)', 0, 180, 1, 1, 1], ['right', '오른쪽 비움<br>(mm)', 0, 180, 1, 1, 1]]
const EXTRAS = [['body_pitch', '수상내용 줄 간격', 100, 300, 5, 0, 100, '%'], ['body_indent', '첫 줄 들여쓰기', 0, 40, 1, 1, 1, 'mm'], ['person_pitch', '인적사항 줄 간격', 100, 300, 5, 0, 100, '%'], ['org_gap', '수여기관과 성명 사이', 0, 40, .5, 1, 1, 'mm']]
function buildDetail () {
  const inp = (r, f, lo, hi, step, d, m, name) => `<input type="number" data-r="${r}" ${f ? `data-f="${f}"` : ''} data-m="${m}" data-d="${d}" min="${lo}" max="${hi}" step="${step}" aria-label="${name}">`
  $('detail').innerHTML = `<div class="line"><b class="grow">글자 크기·위치 세부 설정</b><button data-a="close">닫기</button></div>
  <p class="hint">바꾸면 미리보기에 바로 나타납니다. 거리는 상장 용지에 자를 대고 잰 값(mm)을 넣으면 됩니다.</p>
  <table><tr><th></th>${FIELDS.map(f => `<th>${f[1]}</th>`).join('')}<th>정렬</th><th>굵게</th></tr>${ROWS.map(([r, n, txt]) => `<tr><td>${n}</td>${FIELDS.map(([f, h, lo, hi, s, d, m]) => `<td>${f in W.PRESETS[W.LAYOUT_FIRST][r] ? inp(r, f, lo, hi, s, d, m, n + ' ' + h.replace('<br>', ' ')) : ''}</td>`).join('')}<td>${txt ? `<span class="hint">${txt}</span>` : `<select data-r="${r}" data-f="align" aria-label="${n} 정렬"><option value="left">왼쪽</option><option value="center">가운데</option><option value="right">오른쪽</option></select>`}</td><td><input type="checkbox" data-r="${r}" data-f="bold" aria-label="${n} 굵게"></td></tr>`).join('')}</table>
  <div class="line" style="margin:10px 0">${EXTRAS.map(([k, n, lo, hi, s, d, m, u]) => `<span class="in">${n}</span><span class="unit">${inp(k, '', lo, hi, s, d, m, n)}<i>${u}</i></span>`).join('')}</div>
  <div class="line"><button data-a="reset">처음 값으로</button><button data-a="save">내 양식으로 저장</button><button data-a="del">내 양식 삭제</button></div>`
  $('detail').addEventListener('input', e => {
    const t = e.target, { r, f, m } = t.dataset; if (!r) return
    let v = t.type === 'checkbox' ? t.checked : t.value
    if (t.type === 'number') { v = parseFloat(v); if (!isFinite(v)) return; v = Math.min(+t.max, Math.max(+t.min, v)) / m }
    if (f) lay[r][f] = v; else lay[r] = v
    syncLayout(t)
  })
  $('detail').addEventListener('change', () => syncLayout())
  $('detail').addEventListener('click', e => { const a = e.target.dataset.a; if (a) ({ close: () => { $('detail').hidden = true }, reset: resetLayout, save: saveLayout, del: delLayout })[a]() })
}
async function saveLayout () {
  const n = await askText('내 양식 저장', '양식 이름을 입력하세요. (예: 우리 학교 금박 용지)', layoutName.startsWith(MARK) ? layoutName.slice(2) : '')
  if (!n) return
  layouts[n] = W.clone(lay); layoutName = MARK + n; fillLayouts(); syncLayout(); persist(); toast(`'${n}' 양식을 저장했습니다.`)
}
async function delLayout () {
  if (!layoutName.startsWith(MARK)) return say('양식 삭제', "★ 표시가 붙은 '내 양식'만 삭제할 수 있습니다.")
  if (!await ask('양식 삭제', `<p>'${esc(layoutName.slice(2))}' 양식을 삭제할까요?</p>`, [['삭제', true], ['취소', null]])) return
  delete layouts[layoutName.slice(2)]; layoutName = W.LAYOUT_FIRST; fillLayouts(); resetLayout(); persist()
}

/* ── 글꼴 ── */
/* 함께 올린 무료 글꼴(OFL) + 이 컴퓨터에 깔린 글꼴(윈도우 궁서·바탕·맑은 고딕은 배포할 수 없어 사용자의 PC에서 읽습니다) */
const FONTS = {
  myeongjo: { n: '나눔명조', url: 'fonts/NanumMyeongjo.ttf' }, gowun: { n: '고운바탕', url: 'fonts/GowunBatang.ttf' }, gothic: { n: '나눔고딕', url: 'fonts/NanumGothic.ttf' },
  gungsuh: { n: '궁서체', pc: ['Gungsuh', '궁서'] }, batang: { n: '바탕체', pc: ['Batang', '바탕'] }, malgun: { n: '맑은 고딕', pc: ['Malgun Gothic', 'MalgunGothic', '맑은 고딕'] }
}
const cache = {}
let mine = null
function fillFonts () {
  const o = k => `<option value="${k}">${esc(FONTS[k].n)}${FONTS[k].pc ? ' (이 PC의 글꼴)' : ''}</option>`
  $('font').innerHTML = Object.keys(FONTS).map(o).join('') + (mine ? `<option value="mine">${esc(mine.name)} (넣은 파일)</option>` : '')
  $('font').value = fontKey
}
function fontHint () {
  $('fontHint').textContent = FONTS[fontKey] && FONTS[fontKey].pc ? '이 PC의 글꼴을 쓰고 있습니다. 한 번 읽어 두어 다음에도 그대로 쓰입니다.'
    : "PC용 프로그램처럼 궁서체로 뽑으려면 '궁서체 (이 PC의 글꼴)'을 고르세요. 처음 한 번 글꼴 사용 허용을 묻습니다."
}
const norm = s => s.replace(/[\s-]/g, '').toLowerCase()
function faceFrom (u8, wants) {
  const faces = W.listFaces(u8), w = wants && wants.map(norm)
  const f = w ? faces.find(x => x.names.some(n => w.includes(norm(n)))) : faces[0]
  return f && W.extractFace(u8, f.off)
}
async function fromPC (key) {
  if (!window.queryLocalFonts) throw new Error('nosupport')
  const want = FONTS[key].pc.map(norm), list = await window.queryLocalFonts()
  const hit = list.filter(f => [f.family, f.fullName, f.postscriptName].some(n => want.includes(norm(n))))
  const f = hit.find(x => /regular|보통|normal/i.test(x.style)) || hit[0]
  if (!f) throw new Error(list.length ? 'notfound' : 'denied')
  const u8 = new Uint8Array(await (await f.blob()).arrayBuffer()), face = faceFrom(u8, FONTS[key].pc) || (W.listFaces(u8).length === 1 ? W.extractFace(u8, 0) : null)
  if (!face) throw new Error('notfound')
  return face
}
async function getFont (key, interactive) {
  if (cache[key]) return cache[key]
  let bytes
  if (key === 'mine') bytes = mine.bytes
  else if (FONTS[key].url) { const r = await fetch(FONTS[key].url); if (!r.ok) throw new Error('load'); bytes = new Uint8Array(await r.arrayBuffer()) } else {
    bytes = await fileGet('font:' + key)
    if (!bytes) { if (!interactive) throw new Error('ask'); bytes = await fromPC(key); filePut('font:' + key, bytes) }
  }
  return (cache[key] = W.makeFont(bytes))
}
async function useFont (key, interactive) {
  const old = fontKey
  try { F = await getFont(key, interactive); fontKey = key } catch (e) {
    if (!interactive) { if (key !== 'myeongjo') return useFont('myeongjo'); $('loading').textContent = '글꼴을 불러오지 못했습니다. 새로고침해 주세요.'; return }
    fontKey = old; fillFonts()
    const n = FONTS[key] ? FONTS[key].n : '글꼴', why = e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'denied' : e.message
    return say(`'${n}' 글꼴을 쓸 수 없습니다`, { nosupport: '이 브라우저는 PC의 글꼴을 읽는 기능이 없습니다. 윈도우 PC의 크롬이나 엣지 최신 버전에서 열어 주세요.\n또는 [글꼴 파일 넣기]로 글꼴 파일(ttf·ttc·otf)을 직접 고를 수 있습니다.',
      denied: '글꼴 사용이 허용되지 않았습니다. 주소창 왼쪽의 설정 단추를 눌러 \'글꼴\'을 허용한 뒤 다시 골라 주세요.', notfound: '이 컴퓨터에서 해당 글꼴을 찾지 못했습니다. [글꼴 파일 넣기]로 글꼴 파일을 직접 고를 수 있습니다.' }[why] || '글꼴을 읽지 못했습니다. 다른 글꼴을 골라 주세요.')
  }
  $('loading').hidden = true; fillFonts(); fontHint(); preview(); if (interactive) persist()
}
async function pickFontFile (file) {
  try {
    const u8 = new Uint8Array(await file.arrayBuffer()), faces = W.listFaces(u8)
    let i = 0
    if (faces.length > 1) i = await ask('글꼴 고르기', '<p>이 파일에는 글꼴이 여러 개 들어 있습니다.</p>', faces.map((f, k) => [f.names[f.names.length - 1] || `${k + 1}번째`, k]))
    if (i === null) return
    const bytes = W.extractFace(u8, faces[i].off), font = W.makeFont(bytes)
    if (font.missing('가').length) return say('글꼴 파일 넣기', '한글이 들어 있지 않은 글꼴입니다.')
    mine = { bytes, name: faces[i].names.find(n => /[가-힣]/.test(n)) || font.name || file.name }; cache.mine = font
    filePut('font:mine', mine); useFont('mine', true)
  } catch (e) { say('글꼴 파일 넣기', '글꼴 파일을 읽지 못했습니다. ttf·otf·ttc 파일인지 확인해 주세요.') }
}

/* ── 직인 ── */
function syncSeal () {
  const s = sealImg[group]
  $('sealOn').checked = sealSt[group]; $('sealDel').hidden = !s; $('sealOpts').hidden = !sealSt[group]
  $('sealName').textContent = s ? s.name : '스캔하거나 찍은 도장 그림. 흰 종이 바탕은 자동으로 지워집니다.'
}
async function setSealBlob (g, rec) { sealImg[g] = rec ? Object.assign({}, rec, { bmp: await createImageBitmap(new Blob([rec.png], { type: 'image/png' })) }) : null }
async function pickSeal (file) {
  try {
    const b = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(b.width, b.height)), c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k))
    const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, c.width, c.height)
    const im = x.getImageData(0, 0, c.width, c.height), box = W.sealBox(im.data, c.width, c.height)
    if (!box) return say('직인 이미지', '이미지에서 도장 모양을 찾지 못했습니다.')
    x.putImageData(im, 0, 0)
    const o = document.createElement('canvas'); o.width = box[2] - box[0]; o.height = box[3] - box[1]
    o.getContext('2d').drawImage(c, -box[0], -box[1])
    const png = new Uint8Array(await (await new Promise(ok => o.toBlob(ok, 'image/png'))).arrayBuffer()), rec = { png, name: file.name, w: o.width, h: o.height }
    await setSealBlob(group, rec); filePut('seal:' + group, rec)
    sealSt[group] = true; syncSeal(); preview(); persist()
  } catch (e) { say('직인 이미지', '이미지를 읽을 수 없습니다. PNG나 JPG 파일로 다시 골라 주세요.') }
}

/* ── 미리보기 ── */
function opts () {
  const s = sealSt[group] && sealImg[group]
  return { align: $('align').value, dx: nval('dx'), dy: nval('dy'), layout: lay, seal: s ? { w: s.w, h: s.h, size: nval('sSize'), dx: nval('sDx'), dy: nval('sDy') } : null }
}
let timer
function preview () { clearTimeout(timer); timer = setTimeout(draw, 60) }
function draw () {
  if (!F || !records.length) return
  const c = cert(cur), cv = $('cv'), wpx = Math.round(Math.max(cv.clientWidth, 300) * Math.min(3, window.devicePixelRatio || 1) * 1.25)
  if (cv.width !== wpx) { cv.width = wpx; cv.height = Math.round(wpx * W.PAGE_H / W.PAGE_W) }
  const s = sealImg[group]
  W.paint(cv.getContext('2d'), F, W.certOps(F, c, opts()), cv.width / W.PAGE_W, s && s.bmp)
  $('page').textContent = `${cur + 1} / ${records.length} · ${c.name || '(성명 없음)'}`
  clearTimeout(draw.t); draw.t = setTimeout(persist, 500)
}
function move (d) { cur = Math.max(0, Math.min(records.length - 1, cur + d)); mark(); preview(); const tr = $('tbl').tBodies[0].rows[cur]; if (tr) tr.scrollIntoView({ block: 'nearest', inline: 'nearest' }) }

/* ── 저장 · 인쇄 ── */
function targets () {
  if (!$('onlySel').checked) return records.map((r, i) => i)
  const t = records.map((r, i) => i).filter(i => checked.has(records[i]))
  return t.length ? t : [cur]
}
async function ready (idx) {
  if (!F) { toast('글꼴을 불러오는 중입니다. 잠시 뒤 다시 눌러 주세요.'); return null }
  const certs = idx.map(cert)
  if (sealSt[group] && !sealImg[group]) { say('직인 이미지 확인', "직인 이미지가 없습니다. [직인 이미지 선택]으로 고르거나 '직인 찍기'를 해제해 주세요."); return null }
  const bad = W.validateCerts(F, certs, lay)
  if (bad.length) {
    const li = bad.slice(0, 12).map(([i, m]) => `<li>${idx[i] + 1}번 (${esc(certs[i].name || '성명 없음')}): ${esc(m)}</li>`).join('') + (bad.length > 12 ? `<li>… 외 ${bad.length - 12}건</li>` : '')
    if (!await ask('다음 항목을 확인해 주세요', `<ul>${li}</ul>`, [['돌아가서 고치기', null], ['그대로 계속', true]])) return null
  }
  return certs
}
const pdf = certs => W.buildPdf(F, certs.map(c => W.certOps(F, c, opts())), sealSt[group] && sealImg[group] ? sealImg[group].png : null)
const pdfBlob = b => new Blob([b], { type: 'application/pdf' })
async function busy (btn, fn) {
  if (btn.disabled) return
  btn.disabled = true
  try { await fn() } catch (e) { console.error(e); say('오류', '작업을 마치지 못했습니다.\n' + e.message) } finally { btn.disabled = false }
}
async function savePdf (idx, name) {
  const certs = await ready(idx); if (!certs) return
  save(pdfBlob(await pdf(certs)), W.safeFilename(name(certs)) + '.pdf'); dirty = false; toast(`상장 ${certs.length}건을 PDF로 저장했습니다.`)
}
async function saveEach () {
  const certs = await ready(targets()); if (!certs) return
  const Z = await lib('fflate.js', 'fflate'), files = {}
  for (const c of certs) {
    const stub = W.safeFilename([c.no, c.name || c.line1, c.title].filter(Boolean).join(' ')); let n = stub, k = 2
    while (files[n + '.pdf']) n = `${stub} ${k++}`
    files[n + '.pdf'] = [await pdf([c]), { level: 0 }]
  }
  save(new Blob([Z.zipSync(files)], { type: 'application/zip' }), `상장 사람별 PDF ${certs.length}건.zip`); dirty = false; toast(`${certs.length}개의 PDF를 ZIP 하나로 저장했습니다.`)
}
async function print () {
  const certs = await ready(targets()); if (!certs) return
  const url = URL.createObjectURL(pdfBlob(await pdf(certs))), f = $('pf')
  const loaded = new Promise(ok => { f.onload = ok; f.hidden = false; f.src = url })
  const open = () => window.open(url, '_blank')
  await ask(`상장 ${certs.length}장을 인쇄합니다`, `<p>상장 용지를 넣고, 인쇄 창에서 아래 두 가지만 확인하세요.</p><ul><li>용지: <b>A4</b></li><li>배율: <b>실제 크기(100%)</b> — '용지에 맞춤'이면 글자 위치가 어긋납니다</li></ul><p class="hint">먼저 일반 종이에 한 장 뽑아 상장 용지와 겹쳐 보고, 어긋나면 '인쇄 위치 보정'으로 맞추세요.</p>`,
    [['인쇄 창 열기', 1], ['PDF로 열기', 2], ['취소', null]], null, v => {
      if (v === 2) open()
      if (v === 1) loaded.then(() => { try { f.contentWindow.focus(); f.contentWindow.print() } catch (e) { open() } })
      if (v) dirty = false
    })
  setTimeout(() => URL.revokeObjectURL(url), 600000)
}

/* ── 설정 옮기기 · 도움말 ── */
function exportSettings () { const s = settingsNow(); s.seal = Object.assign({}, s.seal, { school: { on: false }, class: { on: false } }); save(new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' }), '상장 발급 설정.json'); toast('설정을 저장했습니다. 명단과 직인 그림은 들어 있지 않습니다.') }
async function importSettings (file) {
  try {
    const d = JSON.parse(await file.text())
    if (!d || typeof d !== 'object' || !('org_school' in d || 'custom_layouts' in d || 'custom_templates' in d)) throw 0
    if (!await ask('설정 가져오기', '<p>지금 설정(수여기관·문구 틀·내 양식)을 파일 내용으로 바꿉니다. 명단은 그대로 둡니다.</p>', [['바꾸기', true], ['취소', null]])) return
    st = d; group = null; applySettings(); persist(); toast('설정을 가져왔습니다.')
  } catch (e) { say('설정 가져오기', '설정 파일이 아닙니다. [설정 내보내기]로 만든 파일이나 PC용 프로그램의 설정 파일을 골라 주세요.') }
}
const HELP = `<ol><li><b>종류</b>를 고르고 수상내용·날짜·수여기관을 적습니다.</li><li>[명단 붙여넣기]나 [엑셀 불러오기]로 <b>받는 사람</b>을 넣습니다. 엑셀 파일을 표 위에 끌어 놓아도 됩니다.</li><li><b>용지 양식</b>을 고릅니다. 왼쪽 아래에 금박이 있는 용지는 '금박 용지'나 '교육청 표창장 양식'을 고르고, 금박이 끝나는 곳까지 자로 재어 '왼쪽 비움'에 넣습니다.</li><li>미리보기를 넘겨 보며 확인하고 <b>인쇄</b>하거나 PDF로 저장합니다.</li></ol>
<p><b>궁서체로 뽑기</b>\n글꼴에서 '궁서체 (이 PC의 글꼴)'을 고르고 허용을 누릅니다. 윈도우 PC의 크롬·엣지에서 됩니다.</p>
<p><b>개인정보</b>\n명단과 직인은 서버로 보내지 않고 이 컴퓨터 안에서만 처리합니다. 명단은 창을 닫으면 사라지니 필요하면 [명단 저장]을 누르세요. 직인 그림은 이 브라우저에 남으므로, 여럿이 쓰는 컴퓨터라면 쓰고 나서 [이미지 지우기]를 누르세요.</p>`

/* ── 시작 ── */
function applySettings () {
  readSettings()
  $('kind').value = W.KINDS[st.kind] ? st.kind : '상장'
  $('title').value = str(st.class_title, '학급상'); $('prefix').value = str(st.prefix, '{연도}-'); $('align').value = st.align === 'left' ? 'left' : 'right'
  $('dx').value = num(st.dx, 0); $('dy').value = num(st.dy, 0); $('sSize').value = sealSt.size; $('sDx').value = sealSt.dx; $('sDy').value = sealSt.dy
  group = isClass() ? 'class' : 'school'
  fillLayouts(); onKind(); syncLayout(); noHint()
  noRule = [prefix(), Math.trunc(nval('start'))]
}
async function start () {
  $('kind').innerHTML = Object.keys(W.KINDS).map(k => `<option>${k}</option>`).join('')
  $('titles').innerHTML = CLASS_TITLES.map(t => `<option value="${t}">`).join('')
  const d = today(); $('date').value = `${d[0]}-${W.pad(d[1], 2)}-${W.pad(d[2], 2)}`
  buildDetail()
  records = [W.newRecord({ grade: '0', cls: '0', name: '000' })]
  applySettings(); records[0].no = autoNo(0); table(0)
  for (const g of ['school', 'class']) { const r = await fileGet('seal:' + g); if (r) await setSealBlob(g, r).catch(() => {}) }
  syncSeal()
  mine = await fileGet('font:mine') || null
  fontKey = st.web_font === 'mine' && !mine || !(FONTS[st.web_font] || st.web_font === 'mine') ? 'myeongjo' : st.web_font
  await useFont(fontKey)
}
const on = (id, ev, fn) => $(id).addEventListener(ev, fn)
on('kind', 'change', onKind); on('tpl', 'change', onTpl); on('tplSave', 'click', saveTpl); on('tplDel', 'click', delTpl)
for (const id of ['title', 'body', 'org', 'head', 'align', 'dx', 'dy', 'sSize', 'sDx', 'sDy']) on(id, 'input', preview)
on('date', 'change', onNoRule); on('prefix', 'input', onNoRule); on('start', 'input', onNoRule)
on('renumber', 'click', () => { records.forEach((r, i) => { r.no = autoNo(i) }); dirty = true; table() })
on('xlLoad', 'click', () => pick('.xlsx,.xlsm,.xls', loadExcel)); on('paste', 'click', pasteNames)
on('xlForm', 'click', e => busy(e.target, saveForm)); on('xlSave', 'click', e => busy(e.target, saveList)); on('ledger', 'click', e => busy(e.target, saveLedger))
on('rowAdd', 'click', () => { records.push(W.newRecord()); fillNos(); dirty = true; table(records.length - 1); $('tbl').tBodies[0].rows[cur].querySelector('[data-k=name]').focus() })
on('rowDel', 'click', delRows)
on('layout', 'change', () => { layoutName = $('layout').value; resetLayout() }); on('btnLayout', 'click', () => { $('detail').hidden = !$('detail').hidden; syncLayout() })
on('font', 'change', () => useFont($('font').value, true)); on('fontFile', 'click', () => pick('.ttf,.otf,.ttc', pickFontFile))
on('sealPick', 'click', () => pick('image/*', pickSeal))
on('sealOn', 'change', () => { if ($('sealOn').checked && !sealImg[group]) { $('sealOn').checked = false; pick('image/*', pickSeal); return } sealSt[group] = $('sealOn').checked; syncSeal(); preview() })
on('sealDel', 'click', () => { sealImg[group] = null; sealSt[group] = false; fileDel('seal:' + group); syncSeal(); preview(); toast('직인 그림을 이 브라우저에서 지웠습니다.') })
on('prev', 'click', () => move(-1)); on('next', 'click', () => move(1))
on('print', 'click', e => busy(e.target, print)); on('pdfAll', 'click', e => busy(e.target, () => savePdf(targets(), c => `${isClass() && $('title').value.trim() || $('kind').value} 일괄 ${c.length}건`)))
on('pdfOne', 'click', e => busy(e.target, () => savePdf([cur], c => [c[0].title, c[0].name, c[0].no].filter(Boolean).join(' ')))); on('pdfEach', 'click', e => busy(e.target, saveEach))
on('btnHelp', 'click', () => ask('사용 방법', HELP)); on('btnExport', 'click', exportSettings); on('btnImport', 'click', () => pick('.json', importSettings))
const drop = $('drop')
window.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over') })
window.addEventListener('dragleave', e => { if (!e.relatedTarget) drop.classList.remove('over') })
window.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (!f) return; /\.xls[xm]?$/i.test(f.name) ? loadExcel(f) : toast('엑셀 파일(.xlsx, .xls)을 놓아 주세요.') })
window.addEventListener('resize', preview)
window.addEventListener('beforeunload', e => { persist(); if (dirty) { e.preventDefault(); e.returnValue = '' } })
start()
})()
