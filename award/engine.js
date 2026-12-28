// 상장 배치 엔진 — PC용 '상장 자동 발급 시스템' v1.8의 배치 규칙을 그대로 옮긴 것입니다.
// 화면 미리보기와 PDF가 같은 계산 결과(그리기 목록)를 함께 쓰므로 보이는 그대로 인쇄됩니다.
(function (root) {
'use strict'
const D = root.AWARD_DATA
const PAGE_W = 595, PAGE_H = 841, MM = 72 / 25.4
const KINDS = D.KINDS, PRESETS = D.PRESETS
const LAYOUT_FIRST = Object.keys(PRESETS)[0]
const HEAD_BOLD = 0.038, HEAD_GAP_3 = 0.34, HEAD_GAP_2 = 0.9
const TITLE_GAP = { 2: 1.6, 3: 0.68, 4: 0.42, 5: 0.28 }
const TITLE_MIN = 26, MIN_BODY = 16, BODY_DATE_GAP = 30.1, P_GAP = 18, MIN_BOX_W = 20 * MM
const MAX_GAP_EM = 0.9, MAX_CHAR_GAP_EM = 0.35
const LATIN = /[A-Za-z]/, PLACEHOLDER = /OO|○○|[{}]/, ZERO_ONLY = /^[0\s]+$/

const chars = s => Array.from(s)
const len = s => chars(s).length
const clone = o => JSON.parse(JSON.stringify(o))
const words = s => s.split(/\s+/).filter(Boolean)
const pad = (n, k) => String(n).padStart(k, '0')

/* ── 자료 다루기 ── */
const COLS = [['등록번호', 'no'], ['종류', 'kind'], ['상장이름', 'title'], ['학년', 'grade'], ['반', 'cls'], ['성명', 'name'],
  ['소속', 'org'], ['직위', 'pos'], ['부문1', 'part1'], ['부문2', 'part2'], ['수상내용', 'body'], ['날짜', 'date']]
const ALIASES = { 등록번호: 'no', 발급번호: 'no', 상장번호: 'no', 종류: 'kind', 상장종류: 'kind', 상장이름: 'title', 상장명: 'title', 제목: 'title',
  학년: 'grade', 반: 'cls', 성명: 'name', 이름: 'name', 학생명: 'name', 학생이름: 'name', 성함: 'name', 소속: 'org', 직위: 'pos', 직책: 'pos',
  부문1: 'part1', 부문2: 'part2', 수상내용: 'body', 내용: 'body', 본문: 'body', 날짜: 'date', 일자: 'date', 수여일: 'date', 수여일자: 'date', 시상일: 'date', 발급일: 'date' }

function newRecord (kw) {
  const r = {}
  for (const [, k] of COLS) r[k] = ''
  r.extra = {}
  return Object.assign(r, kw || {})
}
function clean (v) {
  if (v === null || v === undefined) return ''
  const t = String(v).normalize('NFC').trim()
  if (['nan', 'nat', 'none'].includes(t.toLowerCase())) return ''
  return t.replace(/^(-?\d+)\.0+$/, '$1')
}
function cleanName (t) {
  t = (t || '').normalize('NFC').trim()
  return LATIN.test(t) ? words(t).join(' ') : t.replace(/ /g, '')
}
function parseDate (t) {
  const m = /(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(t || '')
  return m ? [+m[1], +m[2], +m[3]] : null
}
const fillTemplate = (t, ctx) => t.replace(/\{([^{}]+)\}/g, (all, k) => {
  k = k.trim(); return Object.prototype.hasOwnProperty.call(ctx, k) ? ctx[k] : all
})
const safeFilename = (t, d) => clean(t).replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').trim() || d || '상장'

function resolveCert (rec, common) {
  let kind = rec.kind || common.kind
  if (!KINDS[kind]) kind = common.kind
  const K = KINDS[kind]
  const title = K.custom_title ? (rec.title || common.title || K.title).trim() : K.title
  const dateText = rec.date || common.date_text
  const ymd = parseDate(dateText)
  const grade = rec.grade.replace(/\D/g, '') || rec.grade
  const cls = rec.cls.replace(/\D/g, '') || rec.cls
  const gradeTxt = grade ? `제 ${grade} 학년` + (cls ? ` ${cls} 반` : '') : ''
  const name = cleanName(rec.name)
  const ctx = { 성명: name, 학년: grade, 반: cls, 소속: rec.org, 직위: rec.pos, 종류: kind, 부문1: rec.part1, 부문2: rec.part2, 상장이름: title }
  if (ymd) { ctx['연도'] = String(ymd[0]); ctx['학년도'] = String(ymd[1] >= 3 ? ymd[0] : ymd[0] - 1) }
  Object.assign(ctx, rec.extra || {})
  return { no: rec.no, kind, title, part1: rec.part1, part2: rec.part2, line1: [rec.org, gradeTxt].filter(Boolean).join(' '), pos: rec.pos,
    name, grade, cls, body: fillTemplate(rec.body || common.body, ctx).trim(), ymd, date_raw: dateText,
    org: common.org, head: common.head.replace(/ /g, '') }
}
function parsePastedNames (text) {
  const people = []
  for (let line of (text || '').normalize('NFC').split(/\r\n|\r|\n/)) {
    line = line.trim()
    if (!line) continue
    const tokens = /[\t,]/.test(line) ? line.split(/[\t,]+/).map(t => t.trim()) : words(line)
    const names = [], nums = []
    for (const t of tokens) {
      if (!t) continue
      const core = t.replace(/(학년|반|번)$/, '')
      if (/^\d{1,3}$/.test(core)) nums.push(core); else names.push(t)
    }
    const name = cleanName(names.join(' '))
    if (!name) continue
    people.push({ grade: nums.length >= 2 ? nums[0] : '', cls: nums.length >= 2 ? nums[1] : '',
      num: nums.length >= 3 ? nums[2] : nums.length === 1 ? nums[0] : '', name })
  }
  return people
}
/* rows: 글자 배열의 배열(시트 한 장) → 명단. 머리글을 못 찾으면 빈 목록 */
function recordsFromRows (rows) {
  const norm = v => clean(v).replace(/\(.*?\)|\s+/g, '')
  let head = -1
  for (let r = 0; r < Math.min(rows.length, 20); r++) {
    const cells = rows[r].map(clean)
    if (!cells.some(c => ALIASES[norm(c)] === 'name')) continue
    if (r === 0 || cells.every(c => c.length <= 20)) { head = r; break }
  }
  if (head < 0) return []
  const cols = rows[head].map(clean), keys = cols.map(c => ALIASES[norm(c)]), out = []
  for (const row of rows.slice(head + 1)) {
    const rec = newRecord()
    cols.forEach((col, i) => {
      const val = clean(row[i]), key = keys[i]
      if (key) { if (val || !rec[key]) rec[key] = val } else if (val && col) rec.extra[col] = val
    })
    if (!rec.name && !rec.org) continue
    if (!KINDS[rec.kind]) rec.kind = ''
    const d = parseDate(rec.date)
    if (d) rec.date = `${d[0]}.${pad(d[1], 2)}.${pad(d[2], 2)}`
    out.push(rec)
  }
  return out
}
function normalizeLayout (data, base) {
  const lay = clone(base || PRESETS[LAYOUT_FIRST])
  if (!data || typeof data !== 'object') return lay
  const num = v => typeof v === 'number' && v > -1000 && v < 1000
  for (const key of Object.keys(lay)) {
    const cur = lay[key], got = data[key]
    if (typeof cur !== 'object') { if (num(got) && got >= 0) lay[key] = got; continue }
    for (const k of Object.keys(cur)) {
      const g = got && typeof got === 'object' ? got[k] : undefined
      const ok = k === 'bold' ? typeof g === 'boolean' : k === 'align' ? ['left', 'center', 'right'].includes(g)
        : k === 'size' || k === 'hs' ? num(g) && g > 0 : num(g)
      if (ok) cur[k] = g
    }
  }
  return lay
}

/* ── 배치 계산 (F = 글꼴: F.w(글자들) → 1em 기준 너비) ── */
const sw = (F, t, size, hs = 1, cs = 0) => (F.w(t) * size + cs * size * Math.max(len(t) - 1, 0)) * hs
const spaceW = (F, size, hs, cs) => { const w = F.w(' ') * size; return Math.max(w + 2 * cs * size, Math.min(w, 0.15 * size)) * hs }
const spread = (t, g3, g2) => { const c = chars(t), g = c.length >= 3 ? g3 : g2; return c.map(x => [x, g]) }
function spreadTitle (t) {
  t = (t || '').trim()
  const n = len(t.replace(/ /g, '')), g = TITLE_GAP[n] !== undefined ? TITLE_GAP[n] : n > 5 ? 0.18 : 1.6
  return chars(t).map(x => [x, g])
}
const scaleGaps = (it, k) => it.map(([t, g]) => [t, g * k])
const itemsWidth = (F, it, size, hs = 1, cs = 0) =>
  it.reduce((s, [t]) => s + sw(F, t, size, hs, cs), 0) + it.slice(0, -1).reduce((s, [, g]) => s + g + cs, 0) * size * hs
function rowBox (row) { const l = row.left * MM; return [l, Math.max(PAGE_W - row.right * MM, l + MIN_BOX_W)] }
const rowBase = (row, size) => row.top * MM + (size || row.size) * 0.85
const rowStyle = row => ({ hs: row.hs, cs: row.cs, bold: row.bold ? HEAD_BOLD : 0 })

/* y는 종이 위에서 글자 밑줄까지의 거리(pt) */
function drawText (P, x, y, text, size, st) { P.ops.push({ t: text, x, y, size, hs: st.hs, cs: st.cs, bold: st.bold }) }
function drawItems (P, items, size, base, anchor, align, st, maxW, minSize = 8) {
  const F = P.F
  items = items.filter(([t]) => t !== '')
  if (!items.length) return
  if (maxW) while (size > minSize && itemsWidth(F, items, size, st.hs, st.cs) > maxW + 0.01) size -= 0.5
  const w = itemsWidth(F, items, size, st.hs, st.cs)
  let x = align === 'left' ? anchor : align === 'center' ? anchor - w / 2 : anchor - w
  for (const [t, g] of items) {
    drawText(P, x, base, t, size, st)
    x += sw(F, t, size, st.hs, st.cs) + (g + st.cs) * size * st.hs
  }
}
function drawRow (P, items, row, minSize = 8) {
  const [l, r] = rowBox(row)
  const anchor = { left: l, center: (l + r) / 2, right: r }[row.align]
  drawItems(P, scaleGaps(items, row.gap), row.size, rowBase(row), anchor, row.align, rowStyle(row), r - l, Math.min(minSize, row.size))
}
function splitLong (F, word, size, width, hs, cs) {
  const parts = []; let cur = ''
  for (const ch of chars(word)) {
    if (cur && sw(F, cur + ch, size, hs, cs) > width) { parts.push(cur); cur = ch } else cur += ch
  }
  if (cur) parts.push(cur)
  return parts
}
const bodyIndent = (lay, l, r) => Math.min(lay.body_indent * MM, (r - l) / 2)
function wrapBody (F, text, size, lay) {
  const { hs, cs } = lay.body, [l, r] = rowBox(lay.body), width = r - l, indent = bodyIndent(lay, l, r)
  const sp = spaceW(F, size, hs, cs), lines = []
  for (const para of text.split('\n')) {
    const ws = []
    for (const w of words(para)) sw(F, w, size, hs, cs) > width - indent ? ws.push(...splitLong(F, w, size, width - indent, hs, cs)) : ws.push(w)
    let cur = [], curW = 0
    for (const w of ws) {
      const ww = sw(F, w, size, hs, cs), limit = width - (lines.length ? 0 : indent), need = curW + (cur.length ? sp : 0) + ww
      if (!cur.length || need <= limit + 0.01) { cur.push(w); curW = need } else { lines.push([cur, true]); cur = [w]; curW = ww }
    }
    lines.push([cur, false])
  }
  return lines
}
function layoutBody (F, text, lay) {
  const row = lay.body; let size = row.size
  const smallest = Math.min(MIN_BODY, row.size), room = lay.date.top * MM - BODY_DATE_GAP - row.top * MM
  for (;;) {
    const lines = wrapBody(F, text, size, lay)
    const max = room >= size ? Math.trunc((room - size) / (size * lay.body_pitch) + 1e-6) + 1 : 0
    if (lines.length <= max || size <= smallest) return { size, lines, over: lines.length > max }
    size = Math.max(smallest, Math.round((size - 1) * 10) / 10)
  }
}
function drawBodyLine (P, ws, size, x0, x1, base, justify, sp, st) {
  const F = P.F, { hs, cs } = st
  let gap = sp, charGap = 0, slack = x1 - x0 - ws.reduce((s, w) => s + sw(F, w, size, hs, cs), 0)
  if (justify && slack > 0.01) {
    if (ws.length > 1) { gap = Math.min(slack / (ws.length - 1), MAX_GAP_EM * size); slack -= gap * (ws.length - 1) }
    const n = ws.reduce((s, w) => s + Math.max(len(w) - 1, 0), 0)
    if (slack > 0.01 && n) charGap = Math.min(slack / n, MAX_CHAR_GAP_EM * size)
  }
  let x = x0
  for (const w of ws) {
    if (charGap) {
      const step = charGap + cs * size * hs
      for (const ch of chars(w)) { drawText(P, x, base, ch, size, { hs, cs: 0, bold: st.bold }); x += sw(F, ch, size, hs) + step }
      x -= step
    } else { drawText(P, x, base, w, size, st); x += sw(F, w, size, hs, cs) }
    x += gap
  }
}
function personItems (c) {
  const l1 = c.line1 ? [[c.line1, 0]] : []; let l2 = []
  if (c.name) {
    let g3 = 0.5, g2 = 1
    if (c.pos) l2.push([c.pos, 1]); else if (c.grade || c.cls) l2.push(['성 명 :', 0.5]); else { g3 = 0.9; g2 = 1.8 }
    if (LATIN.test(c.name)) l2.push([c.name, 0]); else l2 = l2.concat(spread(c.name, g3, g2))
  }
  return [l1, l2]
}
function drawPerson (P, c, align, lay) {
  const F = P.F, row = lay.person, st = rowStyle(row), { hs, cs } = st, [l, r] = rowBox(row)
  const its = personItems(c).map(it => scaleGaps(it, row.gap)), parts = [c.part1, c.part2]
  if (parts.some(Boolean)) align = 'right'
  const widths = sz => [Math.max(0, ...parts.filter(Boolean).map(p => sw(F, p, sz, hs, cs))), Math.max(0, ...its.filter(i => i.length).map(i => itemsWidth(F, i, sz, hs, cs)))]
  let size = row.size
  while (size > Math.min(10, row.size)) {
    const [a, b] = widths(size)
    if (a + b + (a && b ? P_GAP : 0) <= r - l) break
    size -= 0.5
  }
  const center = l + widths(size)[0] / 2, b0 = rowBase(row), bases = [b0, b0 + row.size * lay.person_pitch]
  parts.forEach((p, i) => { if (p) drawText(P, center - sw(F, p, size, hs, cs) / 2, bases[i], p, size, st) })
  its.forEach((it, i) => { if (it.length) drawItems(P, it, size, bases[i], align === 'right' ? r : l, align, st) })
}
function headGeometry (F, c, lay) {
  const ro = lay.org, rh = lay.head, org = c.org, [l, r] = rowBox(ro)
  const items = c.head ? scaleGaps(spread(c.head, HEAD_GAP_3, HEAD_GAP_2), rh.gap) : []
  const gap = org && items.length ? lay.org_gap * MM : 0
  let cs = ro.cs, so = ro.size, sh = rh.size
  const widths = () => [org ? sw(F, org, so, ro.hs, cs) : 0, items.length ? itemsWidth(F, items, sh, rh.hs, rh.cs) : 0]
  const over = () => { const [a, b] = widths(); return a + b + gap > r - l }
  if (org && items.length && sh > so) {
    while (cs > -0.18 && over()) cs = Math.max(-0.18, cs - 0.01)
    while (so > Math.max(8, ro.size * 0.75) && over()) so -= 0.5
  }
  while (so > 8 && over()) { so -= 0.5; sh = Math.max(8, sh - 0.5) }
  const [wo, wh] = widths(), total = wo + gap + wh
  const x = { left: l, center: (l + r) / 2 - total / 2, right: r - total }[ro.align]
  return { items, so, sh, cs, x, xHead: x + wo + gap, xEnd: x + total, base: rowBase(ro, Math.max(ro.size, items.length ? rh.size : 0)) }
}
/* 상장 한 장 → 그리기 목록. opt: {align, dx, dy, layout, seal:{w,h,size,dx,dy}} */
function certOps (F, c, opt) {
  const lay = opt.layout, P = { F, ops: [] }
  let geo = headGeometry(F, c, lay)
  const s = opt.seal
  if (s && (c.org || c.head)) {
    const k = s.size * MM / Math.max(s.w, s.h), w = s.w * k, h = s.h * k
    if (geo.xEnd + w * 0.64 > PAGE_W - 26 * MM) {
      geo = headGeometry(F, c, Object.assign({}, lay, { org: Object.assign({}, lay.org, { right: Math.max(lay.org.right, 26 + w * 0.54 / MM) }) }))
    }
    let x = Math.min(geo.xEnd + w * 0.14 - w / 2, PAGE_W - 26 * MM - w) + s.dx * MM
    let y = geo.base - Math.max(geo.so, geo.sh) * 0.37 + s.dy * MM - h / 2
    x = Math.max(0, Math.min(x, PAGE_W - w)); y = Math.max(0, Math.min(y, PAGE_H - h))
    P.ops.push({ seal: true, x, y, w, h })
  }
  if (c.no) drawRow(P, [[c.no.startsWith('제') && c.no.endsWith('호') ? c.no : `제${c.no}호`, 0]], lay.no)
  drawRow(P, spreadTitle(c.title), lay.title, TITLE_MIN)
  drawPerson(P, c, opt.align, lay)
  const row = lay.body, b = layoutBody(F, c.body, lay), [l, r] = rowBox(row), indent = bodyIndent(lay, l, r), sp = spaceW(F, b.size, row.hs, row.cs)
  b.lines.forEach(([ws, just], i) => {
    if (ws.length) drawBodyLine(P, ws, b.size, l + (i ? 0 : indent), r, row.top * MM + i * b.size * lay.body_pitch + b.size * 0.85, just, sp, rowStyle(row))
  })
  drawRow(P, c.ymd ? [[c.ymd[0] + '년', 1], [c.ymd[1] + '월', 1], [c.ymd[2] + '일', 0]] : [[c.date_raw || '', 0]], lay.date)
  if (c.org) drawItems(P, [[c.org, 0]], geo.so, geo.base, geo.x, 'left', Object.assign(rowStyle(lay.org), { cs: geo.cs }))
  if (geo.items.length) drawItems(P, geo.items, geo.sh, geo.base, geo.xHead, 'left', rowStyle(lay.head))
  const dx = (opt.dx || 0) * MM, dy = (opt.dy || 0) * MM
  for (const o of P.ops) { o.x += dx; o.y += dy }
  return P.ops
}
function validateCerts (F, certs, lay) {
  const out = [], seen = {}
  certs.forEach((c, i) => {
    const warn = m => out.push([i, m])
    if (!c.name) warn('성명이 비어 있습니다'); else if (ZERO_ONLY.test(c.name) || PLACEHOLDER.test(c.name)) warn('성명이 예시값입니다')
    if (!c.title) warn('상장 이름이 비어 있습니다')
    if (c.grade === '0' || c.cls === '0') warn('학년/반이 예시값(0)입니다')
    if (!c.body) warn('수상내용이 비어 있습니다')
    else if (PLACEHOLDER.test(c.body)) warn('수상내용에 ○○ 또는 {…} 미완성 부분이 있습니다')
    else if (layoutBody(F, c.body, lay).over) warn('수상내용이 너무 길어 양식 영역을 벗어납니다')
    if (!c.org) warn('수여기관이 비어 있습니다')
    else if (PLACEHOLDER.test(c.org) || /(?<!\d)0\s*학년|(?<!\d)0\s*반/.test(c.org)) warn('수여기관이 예시값입니다')
    if (c.org && headGeometry(F, c, lay).so < lay.org.size * 0.75) warn("수여기관 칸이 좁아 글자가 많이 작아집니다 ('왼쪽 비움'을 줄여 보세요)")
    if (c.head && ZERO_ONLY.test(c.head)) warn('기관장 성명이 예시값입니다')
    if (!c.ymd) warn('날짜를 읽을 수 없습니다 (예: 2026.10.15)')
    if (F.missing) {
      const miss = F.missing([c.no, c.title, c.line1, c.pos, c.name, c.part1, c.part2, c.body, c.org, c.head].join(''))
      if (miss.length) warn(`이 글꼴에 없는 글자가 있어 빈칸으로 나옵니다: ${miss.slice(0, 6).join(' ')}`)
    }
    if (c.no) (seen[c.no] = seen[c.no] || []).push(i)
  })
  for (const no of Object.keys(seen)) for (const i of seen[no].slice(1)) out.push([i, `등록번호 '${no}' 가 중복됩니다`])
  return out.sort((a, b) => a[0] - b[0])
}

/* ── 글꼴 ── */
/* 글꼴 묶음(.ttc)에서 원하는 글꼴 하나를 떼어 냅니다. (바탕·궁서는 batang.ttc 한 파일에 들어 있음) */
function sfntTables (u8, off) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), n = dv.getUint16(off + 4), t = []
  for (let i = 0; i < n; i++) {
    const p = off + 12 + i * 16
    t.push({ tag: String.fromCharCode(u8[p], u8[p + 1], u8[p + 2], u8[p + 3]), sum: dv.getUint32(p + 4), off: dv.getUint32(p + 8), len: dv.getUint32(p + 12) })
  }
  return { ver: dv.getUint32(off), tables: t }
}
function sfntNames (u8, off) {
  const t = sfntTables(u8, off).tables.find(x => x.tag === 'name')
  if (!t) return []
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), n = dv.getUint16(t.off + 2), so = t.off + dv.getUint16(t.off + 4), out = []
  for (let i = 0; i < n; i++) {
    const p = t.off + 6 + i * 12, pid = dv.getUint16(p), id = dv.getUint16(p + 6), l = dv.getUint16(p + 8), o = so + dv.getUint16(p + 10)
    if (![1, 4, 6].includes(id)) continue
    let s = ''
    if (pid === 1) for (let k = 0; k < l; k++) s += String.fromCharCode(u8[o + k]); else for (let k = 0; k + 1 < l; k += 2) s += String.fromCharCode(dv.getUint16(o + k))
    out.push(s)
  }
  return out
}
function listFaces (u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength)
  const offs = []
  if (dv.getUint32(0) === 0x74746366) for (let i = 0; i < dv.getUint32(8); i++) offs.push(dv.getUint32(12 + i * 4)); else offs.push(0)
  return offs.map(o => ({ off: o, names: sfntNames(u8, o) }))
}
function extractFace (u8, off) {
  const { ver, tables } = sfntTables(u8, off)
  return buildSfnt(ver, tables.filter(t => !['EBDT', 'EBLC', 'EBSC', 'DSIG'].includes(t.tag)).map(t => [t.tag, u8.slice(t.off, t.off + t.len)]))
}
/* 표(태그→내용)들을 글꼴 파일 하나로 묶기 */
function buildSfnt (ver, list) {
  const n = list.length, e = Math.floor(Math.log2(n))
  let size = 12 + n * 16
  for (const [, b] of list) size += (b.length + 3) & ~3
  const out = new Uint8Array(size), dv = new DataView(out.buffer)
  dv.setUint32(0, ver); dv.setUint16(4, n); dv.setUint16(6, 16 << e); dv.setUint16(8, e); dv.setUint16(10, n * 16 - (16 << e))
  const sum = (a, l) => { let v = 0; for (let i = a; i < a + l; i += 4) v = (v + dv.getUint32(i)) >>> 0; return v }
  let p = 12 + n * 16, head = -1
  list.sort((a, b) => a[0] < b[0] ? -1 : 1).forEach(([tag, b], i) => {
    const h = 12 + i * 16, l = (b.length + 3) & ~3
    out.set(b, p)
    if (tag === 'head') { head = p; dv.setUint32(p + 8, 0) }
    for (let k = 0; k < 4; k++) out[h + k] = tag.charCodeAt(k)
    dv.setUint32(h + 4, sum(p, l)); dv.setUint32(h + 8, p); dv.setUint32(h + 12, b.length); p += l
  })
  if (head >= 0) dv.setUint32(head + 8, (0xB1B0AFBA - sum(0, size)) >>> 0)
  return out
}
/* 쓰인 글자만 남긴 트루타입 글꼴 만들기 — 라이브러리의 추리기 기능은 일부 한글의 모양을 빠뜨려서 직접 만듭니다. */
function subsetTtf (F, text) {
  const u8 = F.bytes, dir = {}, { ver, tables } = sfntTables(u8, 0)
  for (const t of tables) dir[t.tag] = u8.slice(t.off, t.off + t.len)
  const view = b => new DataView(b.buffer, b.byteOffset, b.byteLength)
  const long = view(dir.head).getInt16(50) === 1, loca = view(dir.loca), nh = view(dir.hhea).getUint16(34), hm = view(dir.hmtx)
  const at = i => long ? loca.getUint32(i * 4) : loca.getUint16(i * 2) * 2
  const gids = [0], map = new Map([[0, 0]]), cmap = []
  const add = g => { let i = map.get(g); if (i === undefined) { map.set(g, i = gids.length); gids.push(g) } return i }
  for (const ch of [...new Set(chars(text))].sort((a, b) => a.codePointAt(0) - b.codePointAt(0))) {
    const cp = ch.codePointAt(0), g = F.fk.glyphForCodePoint(cp).id
    if (g) cmap.push([cp, add(g)])
  }
  const glyphs = []
  for (let i = 0; i < gids.length; i++) {
    const b = dir.glyf.slice(at(gids[i]), at(gids[i] + 1)); glyphs.push(b)
    if (b.length < 10 || view(b).getInt16(0) >= 0) continue
    for (let p = 10, more = true; more;) { // 여러 조각을 겹쳐 만든 글자
      const v = view(b), fl = v.getUint16(p); v.setUint16(p + 2, add(v.getUint16(p + 2)))
      p += 4 + (fl & 1 ? 4 : 2) + (fl & 8 ? 2 : fl & 0x40 ? 4 : fl & 0x80 ? 8 : 0); more = !!(fl & 0x20)
    }
  }
  const n = gids.length, nl = new Uint8Array((n + 1) * 4), nm = new Uint8Array(n * 4)
  const glyf = new Uint8Array(glyphs.reduce((s, b) => s + ((b.length + 3) & ~3), 0) || 4)
  let p = 0
  glyphs.forEach((b, i) => { view(nl).setUint32(i * 4, p); glyf.set(b, p); p += (b.length + 3) & ~3 }); view(nl).setUint32(n * 4, p)
  gids.forEach((g, i) => {
    view(nm).setUint16(i * 4, hm.getUint16(Math.min(g, nh - 1) * 4))
    view(nm).setInt16(i * 4 + 2, g < nh ? hm.getInt16(g * 4 + 2) : hm.getInt16(nh * 4 + (g - nh) * 2))
  })
  view(dir.head).setInt16(50, 1); view(dir.hhea).setUint16(34, n); view(dir.maxp).setUint16(4, n)
  const cm = new Uint8Array(12 + 16 + cmap.length * 12), c = view(cm)
  c.setUint16(2, 1); c.setUint16(4, 3); c.setUint16(6, 10); c.setUint32(8, 12); c.setUint16(12, 12); c.setUint32(16, 16 + cmap.length * 12); c.setUint32(24, cmap.length)
  cmap.forEach(([cp, g], i) => { const o = 28 + i * 12; c.setUint32(o, cp); c.setUint32(o + 4, cp); c.setUint32(o + 8, g) })
  const post = new Uint8Array(32); if (dir.post) post.set(dir.post.subarray(0, 32)); view(post).setUint32(0, 0x30000)
  const list = [['cmap', cm], ['glyf', glyf], ['loca', nl], ['hmtx', nm], ['post', post]]
  for (const t of ['head', 'hhea', 'maxp', 'name', 'OS/2', 'cvt ', 'fpgm', 'prep']) if (dir[t]) list.push([t, dir[t]])
  return buildSfnt(ver, list)
}
/* 빈칸처럼 윤곽이 없는 글자가 글꼴 파일 맨 끝에 있으면 fontkit이 크기를 재다가 멈추는 문제를 막습니다. */
function guardEmptyGlyph (fk) {
  let g = Object.getPrototypeOf(fk.getGlyph(0))
  while (g && !Object.prototype.hasOwnProperty.call(g, '_getCBox')) g = Object.getPrototypeOf(g)
  if (!g || g._guarded) return
  const get = g._getCBox
  g._getCBox = function (x) {
    try { return get.call(this, x) } catch (e) { return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 } }
  }
  g._guarded = true
}
function makeFont (bytes) {
  const fk = root.fontkit.create(bytes); guardEmptyGlyph(fk)
  const em = fk.unitsPerEm, adv = new Map(), paths = new Map(), known = new Map()
  const has = ch => { let v = known.get(ch); if (v === undefined) known.set(ch, v = fk.hasGlyphForCodePoint(ch.codePointAt(0))); return v }
  const cw = ch => { let v = adv.get(ch); if (v === undefined) adv.set(ch, v = fk.glyphForCodePoint(ch.codePointAt(0)).advanceWidth / em); return v }
  return {
    bytes, fk, isCff: !!fk['CFF '] || !!fk.CFF2, name: fk.fullName, em, cw,
    w: t => { let s = 0; for (const ch of t) s += cw(ch); return s },
    missing: t => [...new Set(chars(t).filter(ch => !/\s/.test(ch) && !has(ch)))],
    path: ch => { let p = paths.get(ch); if (!p) paths.set(ch, p = new root.Path2D(fk.glyphForCodePoint(ch.codePointAt(0)).path.toSVG())); return p }
  }
}

/* ── 출력 ── */
function paint (ctx, F, ops, scale, sealImg) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.fillStyle = ctx.strokeStyle = '#000'; ctx.lineJoin = 'miter'
  for (const o of ops) {
    if (o.seal) { ctx.setTransform(scale, 0, 0, scale, 0, 0); if (sealImg) ctx.drawImage(sealImg, o.x, o.y, o.w, o.h); continue }
    let x = 0; const k = o.size / F.em
    for (const ch of o.t) {
      ctx.setTransform(scale * o.hs * k, 0, 0, -scale * k, scale * (o.x + x * o.hs), scale * o.y)
      const p = F.path(ch)
      ctx.fill(p)
      if (o.bold) { ctx.lineWidth = o.bold * F.em; ctx.stroke(p) }
      x += (F.cw(ch) + o.cs) * o.size
    }
  }
}
async function buildPdf (F, pages, sealPng) {
  const L = root.PDFLib, doc = await L.PDFDocument.create()
  doc.registerFontkit(root.fontkit)
  doc.setTitle('상장'); doc.setCreator('상장 자동 발급 시스템 (SmartVibe)')
  // 소수점 배율 때문에 자동 맞춤이 걸리지 않게 '실제 크기'로 인쇄하도록 알려 둡니다.
  doc.catalog.getOrCreateViewerPreferences().setPrintScaling(L.PrintScaling.None)
  const text = pages.map(ops => ops.map(o => o.t || '').join('')).join('')
  const font = await doc.embedFont(F.isCff ? F.bytes : subsetTtf(F, text), { subset: false, features: { liga: false, kern: false } })
  const img = sealPng ? await doc.embedPng(sealPng) : null
  for (const ops of pages) {
    const page = doc.addPage([PAGE_W, PAGE_H]), fkey = page.node.newFontDictionary('F', font.ref)
    const out = [L.setFillingRgbColor(0, 0, 0), L.setStrokingRgbColor(0, 0, 0)]
    if (ops.some(o => o.seal) && img) {
      const o = ops.find(q => q.seal), ikey = page.node.newXObject('Im', img.ref)
      out.push(L.pushGraphicsState(), L.concatTransformationMatrix(o.w, 0, 0, o.h, o.x, PAGE_H - o.y - o.h), L.drawObject(ikey), L.popGraphicsState())
    }
    for (const o of ops) {
      if (o.seal) continue
      out.push(L.pushGraphicsState(), L.concatTransformationMatrix(o.hs, 0, 0, 1, o.x, PAGE_H - o.y))
      if (o.bold) out.push(L.setLineWidth(o.size * o.bold))
      out.push(L.beginText(), L.setFontAndSize(fkey, o.size))
      if (o.cs) out.push(L.setCharacterSpacing(o.cs * o.size))
      if (o.bold) out.push(L.setTextRenderingMode(L.TextRenderingMode.FillAndOutline))
      out.push(L.showText(font.encodeText(o.t)), L.endText(), L.popGraphicsState())
    }
    page.pushOperators(...out)
  }
  return doc.save()
}

/* 직인 이미지 다듬기: 종이 바탕을 희게 하고 도장 부분만 잘라 냅니다. (px: RGBA, 흰 바탕에 합성된 것) */
function sealBox (px, W, H) {
  const hist = new Uint32Array(256), n = W * H
  for (let i = 0; i < n; i++) hist[Math.min(px[i * 4], px[i * 4 + 1], px[i * 4 + 2])]++
  let acc = 0, paper = 255
  for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc >= n * 0.1) { paper = v; break } }
  if (paper >= 110) {
    const white = paper * 0.9
    for (let i = 0; i < n * 4; i++) if (i % 4 !== 3) px[i] = Math.min(255, Math.trunc(px[i] * 255 / white))
  }
  let x0 = W, y0 = H, x1 = -1, y1 = -1
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4
    if (Math.min(px[i], px[i + 1], px[i + 2]) < 200) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  }
  return x1 < 0 ? null : [x0, y0, x1 + 1, y1 + 1]
}

root.Award = { PAGE_W, PAGE_H, MM, KINDS, PRESETS, LAYOUT_FIRST, COLS, pad, clone, newRecord, clean, cleanName, parseDate, safeFilename, resolveCert,
  parsePastedNames, recordsFromRows, normalizeLayout, certOps, validateCerts, listFaces, extractFace, makeFont, paint, buildPdf, sealBox }
})(typeof window !== 'undefined' ? window : globalThis)
