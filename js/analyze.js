// 붙여넣은 글 자동 분류 (데스크앱의 분석기를 옮긴 것: 분류 / 핵심 제목 / 일시 / 장소 / 우선순위)
import { ymd, addDays, pad, clip } from './util.js'

const KW_DEADLINE = ['제출', '마감', '기한', '까지', '회신', '보고', '납부', '접수마감', '신청마감', '제출기한', '제출기일',
  '완료기한', '송부', '회신요망', '제출바랍니다', '제출하여', '기일', '마감일']
const KW_SCHEDULE = ['회의', '일정', '행사', '출장', '방문', '개최', '실시', '진행', '간담회', '협의회', '워크숍', '워크샵',
  '연수', '교육', '설명회', '면담', '점검', '심사', '평가회', '발표회', '총회', '위원회', '세미나', '특강', '당직', '근무']
const KW_TASK = ['처리', '작성', '검토', '확인', '정리', '준비', '요청', '협조', '조치', '추진', '수정', '보완', '점검사항', '업무', '담당']
const KW_URGENT = ['긴급', '즉시', '당장', '시급', '촉박', '독촉', '최종', '필히', '반드시', '지급', '속히']
const KW_HIGH = ['중요', '필수', '우선', '핵심', '주요']
const TITLE_KEY = ['제출', '보고', '개최', '실시', '신청', '안내', '알림', '요청', '협조', '계획', '결과', '운영', '추진', '시행',
  '공고', '모집', '선정', '점검', '평가', '교육', '연수', '회의', '행사', '변경', '연기', '취소', '확정']
const NOISE_PREFIX = ['붙임', '첨부', '관련', '수신', '발신', '참조', '문서번호', '담당', '문의', '연락처', '끝.', '이상', '상기', '위와', '아래와', '다음과']
const ORG_SUFFIX = ['교육청', '교육지원청', '도청', '시청', '군청', '구청', '청', '부', '처', '원', '공사', '공단', '협회', '재단', '센터', '학교', '대학교']
const PLACE_SUFFIX = ['회의실', '대회의실', '소회의실', '강당', '체육관', '교실', '연수원', '청사', '별관', '본관', '신관', '회관', '센터', '홀', '룸', '실',
  '운동장', '도서관', '시청각실', '세미나실', '다목적실', '식당', '호텔', '컨벤션', '캠퍼스', '층']
const WD_MAP = { 월: 0, 화: 1, 수: 2, 목: 3, 금: 4, 토: 5, 일: 6 }

const norm = s => String(s || '').replace(/[ \t]+/g, ' ').trim()
function cleanTitle(s) {
  s = norm(s)
  s = s.replace(/^[-*•●■▶>\s]+/, '')
  s = s.replace(/^(제목|건명|과제명|사업명|공고명)\s*[:：]\s*/, '')
  s = s.replace(/\s*\.+$/, '')
  return s.trim()
}
function mkDate(y, m, d) {
  const x = new Date(y, m - 1, d)
  return (x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d) ? x : null
}
const monIdx = d => (d.getDay() + 6) % 7 // 월=0

export function extractDates(text) {
  const t = String(text || '')
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const cands = []
  const blank = m => ' '.repeat(m.length)
  let masked = t.replace(/(관련|근거|호|제)\s*[:：]?[^\n]{0,40}?\(\s*\d{4}\s*[.\-]\s*\d{1,2}\s*[.\-]\s*\d{1,2}\s*\.?\s*\)/g, blank)
  masked = masked.replace(/[가-힣A-Za-z]+\s*-\s*\d+\s*\(\s*\d{4}[.\-]\d{1,2}[.\-]\d{1,2}\.?\s*\)/g, blank)
  const add = (d, score, pos) => { if (d) cands.push({ d, score, pos }) }
  const dueHint = (tail, head = '') => /까지|기한|시한|마감|限/.test(tail + head) || /^\s*\.?\s*(?:\([월화수목금토일]\))?\s*한(?![가-힣])/.test(tail)

  let m
  const re1 = /(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?/g
  while ((m = re1.exec(masked))) {
    const d = mkDate(+m[1], +m[2], +m[3]); if (!d) continue
    let sc = 50
    if (dueHint(masked.slice(re1.lastIndex, re1.lastIndex + 14), masked.slice(Math.max(0, m.index - 14), m.index))) sc += 60
    add(d, sc, m.index)
  }
  const re2 = /(?<!\d)(\d{1,2})\s*([./월])\s*(\d{1,2})\s*(일)?(?!\d)/g
  while ((m = re2.exec(masked))) {
    const mo = +m[1], dd = +m[3]
    if (!(mo >= 1 && mo <= 12 && dd >= 1 && dd <= 31)) continue
    const after = masked.slice(m.index + m[0].length - (m[4] ? 1 : 0))
    if (m[2] !== '월' && !m[4] && /^(?:(?:만|천|백|억|조)\s?(?:원|명|개|건)|(?:원|명|개|배|점|회|건|%|％|kg|km|cm|mm|시간|분기|학년|학기)(?![가-힣]))/.test(masked.slice(m.index + m[0].length))) continue
    void after
    let d = mkDate(today.getFullYear(), mo, dd); if (!d) continue
    if ((d - today) / 86400000 < -180) d = mkDate(today.getFullYear() + 1, mo, dd) || d
    let sc = 40
    if (dueHint(masked.slice(re2.lastIndex, re2.lastIndex + 14))) sc += 60
    add(d, sc, m.index)
  }
  for (const [pat, off] of [[/오늘|금일|당일/, 0], [/내일|익일|명일/, 1], [/모레|내일모레/, 2], [/글피/, 3], [/어제|전일/, -1]]) {
    const r = pat.exec(masked); if (r) add(addDays(today, off), 55, r.index)
  }
  m = /(\d{1,2})\s*일\s*(뒤|후)/.exec(masked)
  if (m) add(addDays(today, +m[1]), 55, m.index)
  m = /(이번\s*주|금주|다음\s*주|차주|내주|담주)?\s*([월화수목금토일])\s*요일/.exec(masked)
  if (m) {
    const wk = m[1] || '', target = WD_MAP[m[2]]
    const mon = addDays(today, -monIdx(today))
    let d2
    if (/다음|차주|내주|담주/.test(wk)) d2 = addDays(mon, 7 + target)
    else if (/이번|금주/.test(wk)) d2 = addDays(mon, target)
    else d2 = addDays(today, (target - monIdx(today) + 7) % 7)
    add(d2, 58, m.index)
  }
  m = /(이번|금|다음|차|내)\s*달\s*(말|초|중순)/.exec(masked)
  if (m) {
    let base = new Date(today.getFullYear(), today.getMonth(), 1)
    if (/다음|차|내/.test(m[1])) base = new Date(base.getFullYear(), base.getMonth() + 1, 1)
    if (m[2] === '말') add(new Date(base.getFullYear(), base.getMonth() + 1, 0), 45, m.index)
    else if (m[2] === '초') add(base, 45, m.index)
    else add(new Date(base.getFullYear(), base.getMonth(), 15), 45, m.index)
  }
  let tm = ''
  m = /(오전|오후|아침|저녁|밤)?\s*(\d{1,2})\s*(?::|시(?!간))\s*(\d{1,2})?\s*분?/.exec(t)
  if (m) {
    let hh = +m[2]; const mm = +(m[3] || 0); const ap = m[1] || ''
    if (/오후|저녁|밤/.test(ap) && hh < 12) hh += 12
    if (ap === '오전' && hh === 12) hh = 0
    if (hh <= 23 && mm <= 59) tm = pad(hh) + ':' + pad(mm)
  }
  if (!cands.length) return { date: '', time: tm }
  cands.sort((a, b) => b.score - a.score || a.pos - b.pos)
  return { date: ymd(cands[0].d), time: tm }
}

export function extractPlace(text) {
  const t = String(text || '')
  let m
  const re = /([가-힣A-Za-z0-9\s()\-]{2,30}?)\s*(?:에서|에서요|에서 개최|에서 실시)/g
  while ((m = re.exec(t))) {
    let c = norm(m[1])
    c = c.replace(/^.*?(?:일시|시간|장소)\s*[:：]\s*/, '')
    c = c.split('\n').pop().trim()
    c = c.replace(/^.*?(?:오전|오후|아침|저녁|밤)?\s*\d{1,2}\s*[:시]\s*\d{0,2}\s*분?\s*/, '')
    c = c.replace(/^\s*(오늘|금일|내일|모레|명일|익일|글피|어제)\s*/, '')
    c = c.replace(/^\s*\d{1,4}\s*[.\-/년월일]+\s*/, '').replace(/^\s*\(?[월화수목금토일]\)?\s*/, '').trim()
    if (c.length >= 2 && c.length <= 28 && PLACE_SUFFIX.some(s => c.endsWith(s))) return c
  }
  m = /(?:장소|위치|회의장소|개최장소)\s*[:：]\s*([^\n]{2,40})/.exec(t)
  if (m) {
    const c = cleanTitle(m[1]).split(/\s{2,}|\(/)[0].trim()
    if (c) return c.slice(0, 30)
  }
  const re3 = new RegExp('([가-힣A-Za-z0-9]+(?:\\s[가-힣A-Za-z0-9]+){0,3}?(?:' + PLACE_SUFFIX.join('|') + '))', 'g')
  while ((m = re3.exec(t))) {
    const c = norm(m[1])
    if (ORG_SUFFIX.some(s => c.endsWith(s)) && !['회의실', '대회의실', '강당', '센터', '회관'].some(p => c.endsWith(p))) continue
    if (c.length >= 3 && c.length <= 28) return c
  }
  return ''
}

function sentences(text) {
  const out = []
  for (let ln of String(text || '').split('\n')) {
    ln = ln.trim(); if (!ln) continue
    for (const p of ln.split(/(?<=[^\d][.!?])\s+|(?<=하오니)\s+|(?<=바랍니다)\s+/)) if (p.trim()) out.push(p.trim())
  }
  return out
}
function compress(s) {
  s = cleanTitle(s)
  s = s.replace(/^\s*\d+\s*[.)]\s*/, '').replace(/^\s*[가나다라마바사아자차카타파하]\s*[.)]\s*/, '')
  s = s.replace(/(아래와 같이|다음과 같이|붙임과 같이|위와 같이|하기와 같이)\s*/g, '')
  s = s.replace(/\s*(하오니|하니|하였으니|되오니|이오니)[^\n]*$/, '')
  s = s.replace(/(을|를)\s*(개최|실시|시행|운영|추진|제출|보고|안내|공고|모집)[가-힣]*[^\n]*$/, ' $2')
  s = s.replace(/\s*(바랍니다|바람니다|바람|주시기 바랍니다|해 주시기 바랍니다)[\s.]*$/, '')
  s = s.replace(/\s*(합니다|입니다|됩니다|드립니다|하겠습니다)[\s.]*$/, '')
  s = s.replace(/\s*(안내드립니다|알려드립니다|통보합니다|요청합니다)[\s.]*$/, '')
  s = s.replace(/(을|를)\s+(?=\S)/g, ' ')
  s = s.replace(/(하여|하고|하며|하니|해|한|할|하는|하도록)[\s.]*$/, '').replace(/\s*(주시기|주시길|주시어|주기)[\s.]*$/, '')
  s = s.replace(/\s*(?:\d{4}\.\s*)?\d{1,2}\.\s*\d{1,2}\.?\s*(?:\([월화수목금토일]\))?\s*(?:까지|한)\s*/g, ' ').replace(/\s*\d{1,2}월\s*\d{1,2}일\s*(?:\([월화수목금토일]\))?\s*까지\s*/g, ' ')
  s = s.replace(/\s*\d{1,2}\.\s*\d{1,2}\.?\s*(?:\([월화수목금토일]\))?\s*$/, '').replace(/\s+\d{1,2}\.?$/, '')
  return s.replace(/\s+/g, ' ').replace(/^[ .,·]+|[ .,·]+$/g, '')
}
export function extractTitle(text) {
  const t = String(text || '')
  let m = /(?:^|\n)\s*(?:제\s*목|건\s*명|과제명|사업명|공고명)\s*[:：]\s*([^\n]{2,80})/.exec(t)
  if (m) { const v = cleanTitle(m[1]); if (v) return v.slice(0, 70) }
  for (const re of [/【\s*([^】\n]{3,70})\s*】/, /\[\s*([^\]\n]{3,70})\s*\]/, /〔\s*([^〕\n]{3,70})\s*〕/, /<\s*([^>\n]{3,70})\s*>/]) {
    m = re.exec(t)
    if (m) { const v = cleanTitle(m[1]); if (v && !/^\d+$/.test(v)) return v.slice(0, 70) }
  }
  const ss = sentences(t)
  if (!ss.length) return clip(t, 40)
  let best = '', bestSc = -999
  ss.forEach((s, i) => {
    const raw = cleanTitle(s)
    if (!raw || raw.length < 4) return
    if (NOISE_PREFIX.some(p => raw.startsWith(p))) return
    if (/^\d{4}[.\-]\d{1,2}/.test(raw) || /^(\d+|[가-힣])\s*[.)]\s*$/.test(raw)) return
    let sc = 0
    for (const k of TITLE_KEY) if (raw.includes(k)) sc += 12
    if (/(안내|알림|공고|계획|결과|보고서|요청)$/.test(compress(raw))) sc += 10
    const ln = raw.length
    if (ln >= 8 && ln <= 45) sc += 14; else if (ln <= 60) sc += 6; else sc -= (ln - 60) * 0.3
    sc += Math.max(0, 8 - i * 2)
    if (/^\d{4}(년|학년도)/.test(raw)) sc += 8
    if (/연락처|전화|담당자|☎|팩스/.test(raw)) sc -= 25
    if (sc > bestSc) { bestSc = sc; best = raw }
  })
  if (!best) best = ss[0]
  let out = compress(best)
  if (out.length < 4) out = cleanTitle(best)
  return out.slice(0, 70)
}
export function classify(text) {
  const t = String(text || '')
  let d = KW_DEADLINE.filter(k => t.includes(k)).length * 3
  let s = KW_SCHEDULE.filter(k => t.includes(k)).length * 3
  const k = KW_TASK.filter(x => t.includes(x)).length * 2
  if (/까지\s*(제출|회신|보고|송부|납부|신청|완료)/.test(t)) d += 12
  if (/(제출|회신|납부)\s*기한/.test(t)) d += 10
  if (/(일시|시간)\s*[:：]/.test(t) && /(장소)\s*[:：]/.test(t)) s += 12
  if (/(개최|실시)(하오니|합니다|예정)/.test(t)) s += 8
  if (t.trim().length <= 18 && d + s + k === 0) return '메모'
  const best = [['마감', d], ['일정', s], ['업무', k]].sort((a, b) => b[1] - a[1])[0]
  return best[1] <= 0 ? '메모' : best[0]
}
export function guessPrio(text) {
  const t = String(text || '')
  if (KW_URGENT.some(k => t.includes(k))) return '긴급'
  if (KW_HIGH.some(k => t.includes(k))) return '높음'
  return '보통'
}
export function analyze(text) {
  const t = String(text || '').trim()
  const kind = classify(t)
  let title = extractTitle(t)
  let { date, time } = extractDates(t)
  const place = kind !== '메모' ? extractPlace(t) : ''
  if (kind === '마감' && date && !time) time = '18:00'
  if (kind === '메모' && t.length <= 30) title = cleanTitle(t)
  return { kind, title: title || clip(t, 40), body: t, date, time, place, prio: guessPrio(t) }
}
