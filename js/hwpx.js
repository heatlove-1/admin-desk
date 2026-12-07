// HWPX(한글 OWPML) 만들기 · 글 뽑기 · 그림 용량 줄이기 · 같은 양식 파일 합치기
// 쓰기 부분은 여비정산 앱(yeobi-app)의 HWPX 작성기를 공문용으로 고친 것입니다.
import { shrinkImage, extOf } from './util.js'

const JSZip = () => window.JSZip

export function xesc(v) {
  return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}
// 글자 모양: 0 본문 · 1 본문 굵게 · 2 제목 · 3 작은 글 · 4 표 머리 · 5 표 본문
const CH = { body: 0, bold: 1, title: 2, small: 3, th: 4, td: 5 }
// 문단 모양: 0 양쪽 · 1 가운데 · 2 오른쪽 · 3 가운데(위 여백) · 4 왼쪽
const AL = { just: 0, center: 1, right: 2, titleP: 3, left: 4 }
const LSEG = '<hp:linesegarray><hp:lineseg textpos="0" vertpos="0" vertsize="1200" textheight="1200" baseline="1020" spacing="720" horzpos="0" horzsize="48188" flags="393216"/></hp:linesegarray>'

function para(text, ch = CH.body, al = AL.just) {
  return '<hp:p id="0" paraPrIDRef="' + al + '" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0">' +
    '<hp:run charPrIDRef="' + ch + '"><hp:t>' + xesc(text) + '</hp:t></hp:run>' + LSEG + '</hp:p>'
}
function cell(txt, col, row, w, head) {
  return '<hp:tc name="" header="' + (head ? 1 : 0) + '" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="' + (head ? 4 : 3) + '">' +
    '<hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="CENTER" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">' +
    String(txt).split('<br>').map(t => para(t.trim(), head ? CH.th : CH.td, AL.center)).join('') +
    '</hp:subList><hp:cellAddr colAddr="' + col + '" rowAddr="' + row + '"/><hp:cellSpan colSpan="1" rowSpan="1"/>' +
    '<hp:cellSz width="' + w + '" height="1400"/><hp:cellMargin left="283" right="283" top="141" bottom="141"/></hp:tc>'
}
let TBL = 1
function table(rows) {
  const ncol = Math.max(...rows.map(r => r.length))
  const total = 47600
  const w = Math.floor(total / ncol)
  let out = '<hp:p id="0" paraPrIDRef="' + AL.center + '" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="0">'
  out += '<hp:tbl id="' + (TBL++) + '" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="CELL" repeatHeader="1" rowCnt="' + rows.length + '" colCnt="' + ncol + '" cellSpacing="0" borderFillIDRef="2" noAdjust="0">'
  out += '<hp:sz width="' + (w * ncol) + '" height="' + (1400 * rows.length) + '" widthRelTo="ABSOLUTE" heightRelTo="ABSOLUTE" protect="0"/>'
  out += '<hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="COLUMN" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/>'
  out += '<hp:outMargin left="0" right="0" top="0" bottom="0"/><hp:inMargin left="283" right="283" top="141" bottom="141"/>'
  rows.forEach((r, ri) => {
    out += '<hp:tr>'
    for (let c = 0; c < ncol; c++) out += cell(r[c] == null ? '' : r[c], c, ri, w, ri === 0)
    out += '</hp:tr>'
  })
  return out + '</hp:tbl></hp:run>' + LSEG + '</hp:p>'
}

const VERSION = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<hv:HCFVersion xmlns:hv="http://www.hancom.co.kr/hwpml/2011/version" tagetApplication="WORDPROCESSOR" major="5" minor="1" micro="1" buildNumber="0" os="1" xmlVersion="1.4" application="AD Admin Desk" appVersion="1.0"/>'
const CONTAINER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<ocf:container xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf"><ocf:rootfiles><ocf:rootfile full-path="Contents/content.hpf" media-type="application/hwpml-package+xml"/></ocf:rootfiles></ocf:container>'
const MANIFEST = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<odf:manifest xmlns:odf="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" odf:version="1.2"><odf:file-entry odf:full-path="/" odf:media-type="application/hwp+zip"/><odf:file-entry odf:full-path="Contents/header.xml" odf:media-type="application/xml"/><odf:file-entry odf:full-path="Contents/section0.xml" odf:media-type="application/xml"/><odf:file-entry odf:full-path="settings.xml" odf:media-type="application/xml"/></odf:manifest>'
const SETTINGS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<ha:HWPApplicationSetting xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:config="http://www.hancom.co.kr/hwpml/2011/config"><ha:CaretPosition listIDRef="0" paraIDRef="0" pos="0"/><config:config-item-set name="unknown"/></ha:HWPApplicationSetting>'

function hpf(title) {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<hpf:HWPApplicationSetting xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf" xmlns:opf="http://www.idpf.org/2007/opf/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container">' +
    '<opf:package version="" unique-identifier="" id=""><opf:metadata>' +
    '<opf:title>' + xesc(title) + '</opf:title><opf:language>ko</opf:language>' +
    '<opf:meta name="creator" content="AD Admin Desk"/></opf:metadata>' +
    '<opf:manifest>' +
    '<opf:item id="header" href="Contents/header.xml" media-type="application/xml"/>' +
    '<opf:item id="section0" href="Contents/section0.xml" media-type="application/xml"/>' +
    '<opf:item id="settings" href="settings.xml" media-type="application/xml"/>' +
    '</opf:manifest><opf:spine>' +
    '<opf:itemref idref="header" linear="yes"/><opf:itemref idref="section0" linear="yes"/>' +
    '</opf:spine></opf:package></hpf:HWPApplicationSetting>'
}
function fontfaces() {
  const langs = ['HANGUL', 'LATIN', 'HANJA', 'JAPANESE', 'OTHER', 'SYMBOL', 'USER']
  const faces = ['함초롬바탕', '함초롬돋움']
  let out = '<hh:fontfaces itemCnt="7">'
  for (const l of langs) {
    out += '<hh:fontface lang="' + l + '" fontCnt="2">'
    faces.forEach((f, j) => {
      out += '<hh:font id="' + j + '" face="' + f + '" type="TTF" isEmbedded="0"><hh:typeInfo familyType="FCAT_GOTHIC" weight="0" proportion="0" contrast="0" strokeVariation="0" armStyle="0" letterform="0" midline="0" xHeight="0"/></hh:font>'
    })
    out += '</hh:fontface>'
  }
  return out + '</hh:fontfaces>'
}
function charPr(id, height, bold, face = 0) {
  const f = face
  return '<hh:charPr id="' + id + '" height="' + height + '" textColor="#000000" shadeColor="none" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="1">' +
    '<hh:fontRef hangul="' + f + '" latin="' + f + '" hanja="' + f + '" japanese="' + f + '" other="' + f + '" symbol="' + f + '" user="' + f + '"/>' +
    '<hh:ratio hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/>' +
    '<hh:spacing hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/>' +
    '<hh:relSz hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/>' +
    '<hh:offset hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/>' + (bold ? '<hh:bold/>' : '') +
    '<hh:underline type="NONE" shape="SOLID" color="#000000"/><hh:strikeout shape="NONE" color="#000000"/>' +
    '<hh:outline type="NONE"/><hh:shadow type="NONE" color="#C0C0C0" offsetX="10" offsetY="10"/></hh:charPr>'
}
function paraPr(id, align, prev = 0) {
  return '<hh:paraPr id="' + id + '" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="1" suppressLineNumbers="0" checked="0">' +
    '<hh:align horizontal="' + align + '" vertical="BASELINE"/><hh:heading type="NONE" idRef="0" level="0"/>' +
    '<hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="BREAK_WORD" widowOrphan="0" keepWithNext="0" keepLines="0" pageBreakBefore="0" lineWrap="BREAK"/>' +
    '<hh:margin><hc:intent value="0" unit="HWPUNIT"/><hc:left value="0" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/>' +
    '<hc:prev value="' + prev + '" unit="HWPUNIT"/><hc:next value="0" unit="HWPUNIT"/></hh:margin>' +
    '<hh:lineSpacing type="PERCENT" value="160" unit="HWPUNIT"/>' +
    '<hh:border borderFillIDRef="1" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/></hh:paraPr>'
}
function borderFill(id, solid, fill) {
  const t = solid ? 'SOLID' : 'NONE', w = solid ? '0.12 mm' : '0.1 mm'
  return '<hh:borderFill id="' + id + '" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0">' +
    '<hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>' +
    ['left', 'right', 'top', 'bottom'].map(s => '<hh:' + s + 'Border type="' + t + '" width="' + w + '" color="#000000"/>').join('') +
    '<hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/>' +
    (fill ? '<hc:fillBrush><hc:winBrush faceColor="' + fill + '" hatchColor="#999999" alpha="0"/></hc:fillBrush>' : '') + '</hh:borderFill>'
}
function header() {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<hh:head xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core" version="1.4" secCnt="1">' +
    '<hh:beginNum page="1" footnote="1" endnote="1" pic="1" tbl="1" equation="1"/><hh:refList>' + fontfaces() +
    '<hh:borderFills itemCnt="4">' + borderFill(1, false) + borderFill(2, true) + borderFill(3, true) + borderFill(4, true, '#EFEFEF') + '</hh:borderFills>' +
    '<hh:charProperties itemCnt="6">' + charPr(0, 1200, false) + charPr(1, 1200, true) + charPr(2, 1700, true) + charPr(3, 1000, false) + charPr(4, 1100, true) + charPr(5, 1100, false) + '</hh:charProperties>' +
    '<hh:tabProperties itemCnt="1"><hh:tabPr id="0" autoTabLeft="0" autoTabRight="0"/></hh:tabProperties>' +
    '<hh:paraProperties itemCnt="5">' + paraPr(0, 'JUSTIFY') + paraPr(1, 'CENTER') + paraPr(2, 'RIGHT') + paraPr(3, 'CENTER', 600) + paraPr(4, 'LEFT') + '</hh:paraProperties>' +
    '<hh:styles itemCnt="1"><hh:style id="0" type="PARA" name="바탕글" engName="Normal" paraPrIDRef="0" charPrIDRef="0" nextStyleIDRef="0" langID="1042" lockForm="0"/></hh:styles>' +
    '</hh:refList></hh:head>'
}
const SECPR = '<hp:secPr id="" textDirection="HORIZONTAL" spaceColumns="1134" tabStop="8000" tabStopVal="4000" tabStopUnit="MM" outlineShapeIDRef="1" memoShapeIDRef="0" textVerticalWidthHead="0" masterPageCnt="0">' +
  '<hp:grid lineGrid="0" charGrid="0" wonggojiFormat="0" strtnum="0"/><hp:startNum pageStartsOn="BOTH" page="0" pic="0" tbl="0" equation="0"/>' +
  '<hp:visibility hideFirstHeader="0" hideFirstFooter="0" hideFirstMasterPage="0" border="SHOW_ALL" fill="SHOW_ALL" hideFirstPageNum="0" hideFirstEmptyLine="0" showLineNumber="0"/>' +
  '<hp:pagePr landscape="WIDELY" width="59528" height="84188" gutterType="LEFT_ONLY"><hp:margin header="4252" footer="4252" gutter="0" left="5670" right="5670" top="5668" bottom="4252"/></hp:pagePr>' +
  '<hp:footNotePr><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/><hp:noteLine length="-1" type="SOLID" width="0.12 mm" color="#000000"/><hp:noteSpacing betweenNotes="850" belowLine="567" aboveLine="850"/><hp:numbering type="CONTINUOUS" newNum="1"/><hp:placement place="EACH_COLUMN" beneathText="0"/></hp:footNotePr>' +
  '<hp:endNotePr><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/><hp:noteLine length="14692344" type="SOLID" width="0.12 mm" color="#000000"/><hp:noteSpacing betweenNotes="0" belowLine="567" aboveLine="850"/><hp:numbering type="CONTINUOUS" newNum="1"/><hp:placement place="END_OF_DOCUMENT" beneathText="0"/></hp:endNotePr>' +
  '<hp:pageBorderFill type="BOTH" borderFillIDRef="1" textBorder="PAPER" headerInside="0" footerInside="0" fillArea="PAPER"><hp:offset left="1417" right="1417" top="1417" bottom="1417"/></hp:pageBorderFill></hp:secPr>'

// 공문 글(줄 단위, '|' 표)을 HWPX 로 만듭니다. head: [[이름, 값]] (수신 등)
export async function buildDocHwpx(title, body, head = []) {
  let x = '<hp:p id="0" paraPrIDRef="' + AL.center + '" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="' + CH.title + '">' + SECPR +
    '<hp:t>' + xesc(title) + '</hp:t></hp:run><hp:linesegarray><hp:lineseg textpos="0" vertpos="0" vertsize="1700" textheight="1700" baseline="1445" spacing="1020" horzpos="0" horzsize="48188" flags="393216"/></hp:linesegarray></hp:p>'
  x += para('')
  for (const [k, v] of head) if (String(v || '').trim()) x += para(k + '  ' + v, CH.body, AL.left)
  if (head.some(([, v]) => String(v || '').trim())) x += para('')
  const L = String(body || '').replace(/\r\n?/g, '\n').split('\n')
  for (let i = 0; i < L.length;) {
    if (L[i].includes('|') && L[i].split('|').length >= 3 || /^\s*\|/.test(L[i])) {
      const rows = []
      while (i < L.length && L[i].includes('|')) {
        const ln = L[i].trim().replace(/^\||\|$/g, '')
        if (!/^[\s\-:|]+$/.test(ln)) rows.push(ln.split('|').map(s => s.trim()))
        i++
      }
      if (rows.length) x += table(rows)
      continue
    }
    const ln = L[i]
    if (/^\s*[“"]?\s*본 공문은.*발송/.test(ln)) x += para(ln.trim(), CH.body, AL.center)
    else x += para(ln, CH.body, AL.left)
    i++
  }
  const section = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<hs:sec xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" xmlns:hp10="http://www.hancom.co.kr/hwpml/2016/paragraph" xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core">' + x + '</hs:sec>'
  const zip = new (JSZip())()
  zip.file('mimetype', 'application/hwp+zip', { compression: 'STORE' })
  zip.file('version.xml', VERSION)
  zip.file('settings.xml', SETTINGS)
  zip.file('META-INF/container.xml', CONTAINER)
  zip.file('META-INF/manifest.xml', MANIFEST)
  zip.file('Contents/content.hpf', hpf(title))
  zip.file('Contents/header.xml', header())
  zip.file('Contents/section0.xml', section)
  return zip.generateAsync({ type: 'blob', mimeType: 'application/hwp+zip', compression: 'DEFLATE' })
}

// ---------------- 글 뽑기 ----------------
function decodeEnt(s) {
  return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&')
}
export function sectionText(xml) {
  let s = xml.replace(/<hp:tab[^>]*\/>/g, '\t').replace(/<hp:lineBreak[^>]*\/>/g, '\n')
  s = s.replace(/<\/hp:tc>/g, ' | ').replace(/<\/hp:tr>/g, '\n').replace(/<\/hp:p>/g, '\n')
  s = s.replace(/<[^>]+>/g, '')
  return decodeEnt(s).replace(/ \| \n/g, '\n').replace(/\n{3,}/g, '\n\n')
}
async function hpfOrder(zip) {
  const hf = zip.file('Contents/content.hpf')
  const txt = hf ? await hf.async('string') : ''
  const items = {}
  for (const m of txt.matchAll(/<opf:item\b[^>]*>/g)) {
    const id = /\bid="([^"]*)"/.exec(m[0]), href = /\bhref="([^"]*)"/.exec(m[0])
    if (id && href) items[id[1]] = href[1]
  }
  const spine = [...txt.matchAll(/<opf:itemref\b[^>]*idref="([^"]*)"/g)].map(m => items[m[1]]).filter(h => /section\d+\.xml$/i.test(h || ''))
  if (spine.length) return { hpf: txt, items, sections: spine }
  const secs = Object.keys(zip.files).filter(n => /^Contents\/section\d+\.xml$/i.test(n)).sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]))
  return { hpf: txt, items, sections: secs }
}
export async function hwpxText(buf) {
  const zip = await JSZip().loadAsync(buf)
  const { sections } = await hpfOrder(zip)
  let out = ''
  for (const s of sections) { const f = zip.file(s); if (f) out += sectionText(await f.async('string')) + '\n' }
  return out.trim()
}
export async function docxText(buf) {
  const zip = await JSZip().loadAsync(buf)
  const f = zip.file('word/document.xml')
  if (!f) return ''
  let s = await f.async('string')
  s = s.replace(/<w:tab\/>/g, '\t').replace(/<w:br[^>]*\/>/g, '\n').replace(/<\/w:tc>/g, ' | ').replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '')
  return decodeEnt(s).replace(/\n{3,}/g, '\n\n').trim()
}
export async function xlsxText(buf, maxRows = 400) {
  const zip = await JSZip().loadAsync(buf)
  const ssf = zip.file('xl/sharedStrings.xml')
  const ss = []
  if (ssf) {
    const x = await ssf.async('string')
    for (const m of x.matchAll(/<si>([\s\S]*?)<\/si>/g)) ss.push(decodeEnt(m[1].replace(/<rPh[\s\S]*?<\/rPh>/g, '').replace(/<[^>]+>/g, '')))
  }
  const sheets = Object.keys(zip.files).filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()
  let out = ''
  for (const sn of sheets.slice(0, 3)) {
    const x = await zip.file(sn).async('string')
    out += '[' + sn.replace(/^.*\//, '') + ']\n'
    let n = 0
    for (const r of x.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
      if (++n > maxRows) break
      const cells = []
      for (const c of r[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attrs = c[1], inner = c[2] || ''
        const v = /<v>([\s\S]*?)<\/v>/.exec(inner)
        let val = v ? v[1] : (/<t[^>]*>([\s\S]*?)<\/t>/.exec(inner) || [])[1] || ''
        if (/t="s"/.test(attrs) && v) val = ss[+v[1]] || ''
        cells.push(decodeEnt(val))
      }
      if (cells.some(c => c.trim())) out += cells.join('\t') + '\n'
    }
  }
  return out.trim()
}

// ---------------- 그림 용량 줄이기 ----------------
async function hasAlpha(blob) {
  try {
    const bmp = await createImageBitmap(blob)
    const k = Math.min(1, 256 / Math.max(bmp.width, bmp.height))
    const cv = document.createElement('canvas')
    cv.width = Math.max(1, Math.round(bmp.width * k)); cv.height = Math.max(1, Math.round(bmp.height * k))
    const ctx = cv.getContext('2d')
    ctx.drawImage(bmp, 0, 0, cv.width, cv.height)
    const d = ctx.getImageData(0, 0, cv.width, cv.height).data
    for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true
    return false
  } catch (e) { return true }
}
// opt: {maxSide, quality, onProgress}
export async function compressHwpx(buf, opt = {}) {
  const maxSide = opt.maxSide || 1600, quality = opt.quality || 0.75
  const zip = await JSZip().loadAsync(buf)
  const names = Object.keys(zip.files).filter(n => /^(BinData|Preview)\/[^/]+\.(png|jpe?g|bmp)$/i.test(n))
  let hpfTxt = zip.file('Contents/content.hpf') ? await zip.file('Contents/content.hpf').async('string') : ''
  let headTxt = zip.file('Contents/header.xml') ? await zip.file('Contents/header.xml').async('string') : ''
  let changed = 0, saved = 0, i = 0
  for (const name of names) {
    i++
    if (opt.onProgress) opt.onProgress('그림 ' + i + '/' + names.length + ' 처리 중')
    const data = await zip.file(name).async('uint8array')
    if (data.length < (opt.minBytes || 40 * 1024)) continue
    const ext = extOf(name)
    const mime = ext === 'png' ? 'image/png' : ext === 'bmp' ? 'image/bmp' : 'image/jpeg'
    const src = new Blob([data], { type: mime })
    let toJpg = ext !== 'png'
    if (ext === 'png' && !name.startsWith('Preview/')) toJpg = !(await hasAlpha(src))
    if (name.startsWith('Preview/')) toJpg = false
    let r
    try { r = await shrinkImage(src, maxSide, quality, !toJpg) } catch (e) { continue }
    const nb = new Uint8Array(await r.blob.arrayBuffer())
    if (nb.length >= data.length * 0.9) continue
    const newExt = toJpg ? 'jpg' : ext
    if (newExt !== ext && name.startsWith('BinData/')) {
      const base = name.slice('BinData/'.length).replace(/\.[^.]+$/, '')
      const newName = 'BinData/' + base + '.' + newExt
      // content.hpf 의 항목 경로·형식과 header.xml(옛 형식)의 파일 이름을 함께 바꿉니다.
      const oldHref = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      hpfTxt = hpfTxt.replace(new RegExp('<opf:item\\b[^>]*href="' + oldHref + '"[^>]*>', 'g'), tag =>
        tag.replace('href="' + name + '"', 'href="' + newName + '"').replace(/media-type="[^"]*"/, 'media-type="image/jpeg"'))
      headTxt = headTxt.replace(new RegExp('BinData="' + (base + '.' + ext).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"([^>]*?)Format="[^"]*"', 'g'), 'BinData="' + base + '.jpg"$1Format="jpg"')
      zip.remove(name)
      zip.file(newName, nb, { binary: true })
    } else {
      zip.file(name, nb, { binary: true })
    }
    changed++; saved += data.length - nb.length
  }
  if (hpfTxt) zip.file('Contents/content.hpf', hpfTxt)
  if (headTxt) zip.file('Contents/header.xml', headTxt)
  const mt = zip.file('mimetype')
  if (mt) zip.file('mimetype', await mt.async('string'), { compression: 'STORE' })
  const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/hwp+zip', compression: 'DEFLATE', compressionOptions: { level: 9 } })
  return { blob, changed, total: names.length, saved }
}

// ---------------- 같은 양식 HWPX 합치기 ----------------
function headerKey(x) {
  return x.replace(/<hh:binDataList[\s\S]*?<\/hh:binDataList>/, '').replace(/\bsecCnt="\d+"/, '').replace(/\s+/g, ' ')
}
// buffers: [{name, buf}] → {blob, sameStyle:boolean, warn:[]}
export async function mergeHwpx(files, onProgress) {
  const warn = []
  const base = await JSZip().loadAsync(files[0].buf)
  const b = await hpfOrder(base)
  let hpfTxt = b.hpf
  let headTxt = await base.file('Contents/header.xml').async('string')
  const baseKey = headerKey(headTxt)
  let secN = Math.max(-1, ...Object.keys(base.files).filter(n => /^Contents\/section\d+\.xml$/i.test(n)).map(n => parseInt(n.match(/section(\d+)/i)[1]))) + 1
  let sameStyle = true
  const addManifest = [], addSpine = [], addBinList = []
  for (let k = 1; k < files.length; k++) {
    if (onProgress) onProgress((k + 1) + '/' + files.length + ' 합치는 중')
    const z = await JSZip().loadAsync(files[k].buf)
    const o = await hpfOrder(z)
    const hx = z.file('Contents/header.xml') ? await z.file('Contents/header.xml').async('string') : ''
    if (headerKey(hx) !== baseKey) { sameStyle = false; warn.push(files[k].name) }
    // 그림 이름 바꾸기
    const ren = {}
    for (const [id, href] of Object.entries(o.items)) {
      if (!/^BinData\//.test(href)) continue
      const nid = id + '_m' + k
      const ext = extOf(href)
      const nhref = 'BinData/' + nid + '.' + ext
      const f = z.file(href)
      if (!f) continue
      base.file(nhref, await f.async('uint8array'), { binary: true })
      ren[id] = nid
      const tag = (o.hpf.match(new RegExp('<opf:item\\b[^>]*\\bid="' + id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"[^>]*>')) || [''])[0]
      const mt = (/media-type="([^"]*)"/.exec(tag) || [])[1] || 'image/' + (ext === 'jpg' ? 'jpeg' : ext)
      addManifest.push('<opf:item id="' + nid + '" href="' + nhref + '" media-type="' + mt + '" isEmbeded="1"/>')
      addBinList.push({ nid, ext })
    }
    for (const s of o.sections) {
      const f = z.file(s)
      if (!f) continue
      let x = await f.async('string')
      for (const [id, nid] of Object.entries(ren)) x = x.split('binaryItemIDRef="' + id + '"').join('binaryItemIDRef="' + nid + '"')
      const nm = 'Contents/section' + secN + '.xml'
      base.file(nm, x)
      addManifest.push('<opf:item id="section' + secN + '" href="' + nm + '" media-type="application/xml"/>')
      addSpine.push('<opf:itemref idref="section' + secN + '" linear="yes"/>')
      secN++
    }
  }
  hpfTxt = hpfTxt.replace('</opf:manifest>', addManifest.join('') + '</opf:manifest>').replace('</opf:spine>', addSpine.join('') + '</opf:spine>')
  headTxt = headTxt.replace(/\bsecCnt="\d+"/, 'secCnt="' + secN + '"')
  if (/<hh:binDataList/.test(headTxt) && addBinList.length) {
    let cnt = +(/<hh:binDataList itemCnt="(\d+)"/.exec(headTxt) || [0, 0])[1]
    const items = addBinList.map(x => '<hh:binItem id="' + (cnt++) + '" Type="Embedding" BinData="' + x.nid + '.' + x.ext + '" Format="' + x.ext + '"/>').join('')
    headTxt = headTxt.replace('</hh:binDataList>', items + '</hh:binDataList>').replace(/<hh:binDataList itemCnt="\d+"/, '<hh:binDataList itemCnt="' + cnt + '"')
  }
  base.file('Contents/content.hpf', hpfTxt)
  base.file('Contents/header.xml', headTxt)
  const mt = base.file('mimetype')
  if (mt) base.file('mimetype', await mt.async('string'), { compression: 'STORE' })
  const blob = await base.generateAsync({ type: 'blob', mimeType: 'application/hwp+zip', compression: 'DEFLATE', compressionOptions: { level: 6 } })
  return { blob, sameStyle, warn }
}
