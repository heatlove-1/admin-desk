// 홈 · 마감 · 일정 · 업무 · 메모 · 자주 쓰는 문구 · 연락처 · 여비정산
import { h, $, $$, esc, toast, openModal, confirmBox, copyText, todayStr, parseDate, diffDays, dateLabel, ddayText, clip, ymd, addDays, weekdayKo, newId, nowStamp, download, pickFiles, shrinkImage, firstLine } from '../util.js'
import { state, save, addItem, removeItem, KIND_KEY, imgPut, imgGet, imgDel } from '../store.js'
import { analyze } from '../analyze.js'
import { generate, hasKey, textPart, maskKeep, unmask, AI_SITES } from '../ai.js'
import { registerHook } from '../filetools.js'

let nav = () => {}
export function setDeskNavigator(fn) { nav = fn }
const PRIOS = ['긴급', '높음', '보통', '낮음']
const PR = { 긴급: 0, 높음: 1, 보통: 2, 낮음: 3 }
const TIMES = [''].concat(Array.from({ length: 48 }, (_, i) => String(Math.floor(i / 2)).padStart(2, '0') + ':' + (i % 2 ? '30' : '00')))
const timeOpts = v => TIMES.map(t => '<option' + (t === v ? ' selected' : '') + ' value="' + t + '">' + (t || '시간 없음') + '</option>').join('')
const prioOpts = v => PRIOS.map(p => '<option' + (p === v ? ' selected' : '') + '>' + p + '</option>').join('')
const live = a => a.filter(x => !x.done && !x.hidden)

// ---------------- 공용: 항목 카드 / 편집 ----------------
// ---- 미루기 (데스크앱과 같이: 지난 항목은 오늘 기준, 아니면 그 날짜 기준으로 n일 뒤) ----
let lastSnooze = null
export function snooze(it, days, toDate) {
  const base = parseDate(it.date) || new Date()
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const from = base < today ? today : base
  const nd = toDate ? parseDate(toDate) : addDays(from, days)
  if (!nd) return
  lastSnooze = { it, date: it.date, end: it.end_date }
  const shift = Math.round((nd - base) / 86400000)
  it.date = ymd(nd)
  if (it.end_date) { const e = parseDate(it.end_date); if (e) it.end_date = ymd(addDays(e, shift)) }
  // 연동된 항목(일정↔마감)도 같이 옮깁니다.
  for (const k of ['deadlines', 'schedules', 'tasks']) for (const x of state[k]) if (x !== it && (x.link_id === it.id || (it.link_id && x.id === it.link_id))) x.date = it.date
  save('snooze')
  toast(clip(it.title, 20) + ' → ' + dateLabel(it.date) + '로 미뤘습니다 (Ctrl+Z 되돌리기)', 3500)
}
export function undoSnooze() {
  if (!lastSnooze) return false
  const { it, date, end } = lastSnooze
  it.date = date; it.end_date = end; lastSnooze = null
  save('snooze'); toast('미루기를 되돌렸습니다.')
  return true
}
async function pickSnoozeDate(it) {
  const body = h('<div><div class="row gap wrap snz">' + [['모레', 2], ['3일 뒤', 3], ['다음 주 월요일', 'mon'], ['다음 달 1일', 'm1']].map(([l, v]) => '<button class="btn sm" data-v="' + v + '">' + l + '</button>').join('') + '</div><label class="lbl">날짜 고르기</label><input type="date" class="inp"></div>')
  $('input', body).value = it.date || todayStr()
  const r = await openModal({
    title: '언제로 미룰까요?', body, buttons: [{ label: '취소', value: null }, { label: '이 날짜로', kind: 'primary', onClick: b => ({ to: $('input', b).value }) }],
    onOpen: (b, close) => $$('[data-v]', b).forEach(x => x.onclick = () => close({ v: x.dataset.v }))
  })
  if (!r) return
  const today = new Date(); today.setHours(0, 0, 0, 0)
  if (r.to) return snooze(it, 0, r.to)
  if (r.v === 'mon') return snooze(it, 0, ymd(addDays(today, 7 - ((today.getDay() + 6) % 7))))
  if (r.v === 'm1') return snooze(it, 0, ymd(new Date(today.getFullYear(), today.getMonth() + 1, 1)))
  snooze(it, +r.v)
}

function itemCard(it, kind, opt = {}) {
  const t = todayStr()
  const over = !it.done && it.date && it.date < t && kind !== '일정' && kind !== '메모'
  const dd = it.date && kind !== '메모' ? ddayText(it.date) : ''
  const meta = [it.date ? dateLabel(it.date) + (it.end_date ? '~' + dateLabel(it.end_date) : '') : '', it.time, it.place, it.repeat ? '🔁' + it.repeat : ''].filter(Boolean).join(' · ')
  const el = h('<div class="item p' + (PR[it.prio] ?? 2) + (it.done ? ' done' : '') + (over ? ' over' : '') + '">' +
    '<button class="chk" title="완료">' + (it.done ? '✓' : '') + '</button>' +
    '<div class="item-main"><div class="item-title"></div><div class="item-meta"></div>' + (it.body && opt.body !== false ? '<div class="item-body"></div>' : '') + '<div class="thumbs"></div></div>' +
    '<div class="item-side">' + (dd ? '<span class="dd' + (over ? ' red' : dd === 'D-DAY' ? ' today' : '') + '">' + dd + '</span>' : '') +
    (it.prio && it.prio !== '보통' && kind !== '메모' ? '<span class="pr">' + it.prio + '</span>' : '') +
    (!it.done && kind !== '메모' ? '<span class="snz-btns"><button class="btn xs" data-s1 title="내일로 미루기">내일</button><button class="btn xs" data-s7 title="1주 뒤로 미루기">+1주</button><button class="btn xs" data-sx title="날짜 골라 미루기">⋯</button></span>' : '') +
    '<button class="icon-btn" data-e title="고치기">✎</button><button class="icon-btn" data-d title="지우기">🗑</button></div></div>')
  $('.item-title', el).textContent = it.title || '(제목 없음)'
  $('.item-meta', el).textContent = [kind && opt.showKind ? kind : '', meta].filter(Boolean).join(' · ')
  if (it.body && opt.body !== false) $('.item-body', el).textContent = clip(it.body, 160)
  $('.chk', el).onclick = () => toggleDone(it, kind)
  $('[data-e]', el).onclick = () => editItem(kind, it)
  if ($('[data-s1]', el)) {
    $('[data-s1]', el).onclick = () => snooze(it, 1)
    $('[data-s7]', el).onclick = () => snooze(it, 7)
    $('[data-sx]', el).onclick = () => pickSnoozeDate(it)
  }
  $('[data-d]', el).onclick = async () => { if (await confirmBox('“' + clip(it.title, 30) + '”을(를) 지울까요?', '지우기', true)) { (it.images || []).forEach(n => imgDel(n)); removeItem(it); toast('지웠습니다.') } }
  if ((it.images || []).length) loadThumbs($('.thumbs', el), it.images)
  return el
}
async function loadThumbs(box, names) {
  for (const n of names.slice(0, 6)) {
    const b = await imgGet(n)
    if (!b) continue
    const im = document.createElement('img')
    im.src = URL.createObjectURL(b)
    im.onclick = () => openModal({ title: '이미지', wide: true, body: '<img style="max-width:100%" src="' + im.src + '">' })
    box.appendChild(im)
  }
}
function nextDate(s, rule) {
  const d = parseDate(s)
  if (!d) return ''
  if (rule === '매일') return ymd(addDays(d, 1))
  if (rule === '매주') return ymd(addDays(d, 7))
  if (rule === '매월') { const n = new Date(d.getFullYear(), d.getMonth() + 1, Math.min(d.getDate(), 28)); const last = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate(); n.setDate(Math.min(d.getDate(), last)); return ymd(n) }
  if (rule === '매년') return ymd(new Date(d.getFullYear() + 1, d.getMonth(), d.getDate()))
  return ''
}
export function toggleDone(it, kind) {
  it.done = !it.done
  if (it.done && it.repeat && it.date) {
    const nd = nextDate(it.date, it.repeat)
    if (nd) { addItem(kind, { ...it, id: undefined, done: false, date: nd, end_date: '', images: [], ts: nowStamp() }); toast('다음 회차(' + dateLabel(nd) + ')를 만들었습니다.') }
  }
  save('done')
}
export function editItem(kind, it, preset) {
  const isNew = !it
  const v = it || { title: '', body: '', date: '', time: '', end_date: '', place: '', prio: '보통', repeat: '', ...(preset || {}) }
  const body = h(`<div class="form">
    <div class="row gap"><label class="lbl inline">종류</label><select class="inp" data-k>${['마감', '일정', '업무', '메모'].map(k => '<option' + (k === kind ? ' selected' : '') + '>' + k + '</option>').join('')}</select>
    <label class="lbl inline">중요도</label><select class="inp" data-prio>${prioOpts(v.prio || '보통')}</select></div>
    <label class="lbl">제목</label><input class="inp" data-title>
    <div class="two"><div><label class="lbl">날짜</label><input type="date" class="inp" data-date></div><div><label class="lbl">시간</label><select class="inp" data-time>${timeOpts(v.time || '')}</select></div></div>
    <div class="two"><div><label class="lbl">종료일(기간 일정)</label><input type="date" class="inp" data-end></div><div><label class="lbl">반복</label><select class="inp" data-rep>${['', '매일', '매주', '매월', '매년'].map(r => '<option' + (r === (v.repeat || '') ? ' selected' : '') + ' value="' + r + '">' + (r || '반복 없음') + '</option>').join('')}</select></div></div>
    <label class="lbl">장소</label><input class="inp" data-place>
    <label class="lbl">내용</label><textarea class="inp" rows="6" data-body></textarea>
    ${isNew ? '<label class="small"><input type="checkbox" data-alsodl> 일정이면 같은 날 마감도 함께 만들기</label>' : ''}
  </div>`)
  $('[data-title]', body).value = v.title || ''
  $('[data-date]', body).value = v.date || ''
  $('[data-end]', body).value = v.end_date || ''
  $('[data-place]', body).value = v.place || ''
  $('[data-body]', body).value = v.body || ''
  return openModal({
    title: isNew ? '새 항목' : '고치기', body, wide: true,
    buttons: [{ label: '취소', value: null }, {
      label: isNew ? '등록' : '저장', kind: 'primary', onClick: b => {
        const k2 = $('[data-k]', b).value
        const data = {
          title: $('[data-title]', b).value.trim() || clip(firstLine($('[data-body]', b).value), 50), body: $('[data-body]', b).value,
          date: $('[data-date]', b).value, time: $('[data-time]', b).value, end_date: $('[data-end]', b).value, place: $('[data-place]', b).value.trim(),
          prio: $('[data-prio]', b).value, repeat: $('[data-rep]', b).value
        }
        if (!data.title) { toast('제목을 넣어 주세요.'); return false }
        if (data.end_date && data.date && data.end_date < data.date) { toast('종료일이 시작일보다 빠릅니다.'); return false }
        if (isNew) {
          const it2 = addItem(k2, data)
          const also = $('[data-alsodl]', b)
          if (also && also.checked && k2 === '일정' && data.date) { const dl = addItem('마감', { ...data, time: data.time || '18:00', link_id: it2.id }); it2.link_id = dl.id }
          toast(k2 + ' 등록: ' + clip(data.title, 30))
        } else if (k2 !== kind) {
          removeItem(it); addItem(k2, { ...it, ...data, id: it.id }); toast(k2 + '(으)로 옮겼습니다.')
        } else { Object.assign(it, data); save('edit'); toast('저장했습니다.') }
        return true
      }
    }]
  })
}

// ---------------- 붙여넣기 → (AI) 정리 → 등록 ----------------
// 창을 바로 열어 규칙으로 읽은 결과를 먼저 보여 주고, Gemini 키가 있으면 AI가 여러 건으로 나눠 다시 채웁니다.
const AI_SCHEMA = {
  type: 'OBJECT', properties: {
    items: {
      type: 'ARRAY', items: {
        type: 'OBJECT', properties: {
          kind: { type: 'STRING', enum: ['마감', '일정', '업무', '메모'] }, title: { type: 'STRING' }, date: { type: 'STRING' }, end_date: { type: 'STRING' },
          time: { type: 'STRING' }, place: { type: 'STRING' }, prio: { type: 'STRING', enum: PRIOS }
        }, required: ['kind', 'title']
      }
    }
  }, required: ['items']
}
const AI_SYS = () => '너는 교육청·학교 행정 업무 비서다. 붙여넣은 공문·메신저 글에서 사용자가 챙겨야 할 것을 뽑는다. ' +
  '마감: 제출·회신·보고 기한이 있는 일. 일정: 회의·행사·출장·연수처럼 그 시각에 가야 하는 일. 업무: 날짜 없는 할 일이나 준비할 일. 메모: 나머지 참고 내용. ' +
  '오늘은 ' + todayStr() + '(' + '일월화수목금토'[new Date().getDay()] + ')이다. 날짜는 YYYY-MM-DD, 시간은 HH:MM(24시간). 연도가 없으면 가장 가까운 앞날로 본다. ' +
  "'관련: 부서-1234(2026. 9. 1.)' 같은 문서번호 속 날짜는 기한이 아니다. 제목은 25자 안팎의 명사형(예: 2027 운영계획 제출). " +
  '한 글에 할 일이 여러 개면 나눈다. 마감에 시간이 없으면 18:00. 없는 값은 빈 문자열. 긴급·필수·즉시 같은 말이 있으면 prio를 긴급/높음으로.'

function rowEl(r) {
  const el = h(`<div class="pc-row"><input type="checkbox" class="pc-on" checked>
    <select class="inp sm pc-k">${['마감', '일정', '업무', '메모'].map(k => '<option' + (k === r.kind ? ' selected' : '') + '>' + k + '</option>').join('')}</select>
    <input class="inp sm pc-t" placeholder="제목"><input type="date" class="inp sm pc-d"><select class="inp sm pc-tm">${timeOpts(r.time || '')}</select>
    <input class="inp sm pc-p" placeholder="장소"><select class="inp sm pc-pr">${prioOpts(r.prio || '보통')}</select></div>`)
  $('.pc-t', el).value = r.title || ''
  $('.pc-d', el).value = r.date || ''
  $('.pc-p', el).value = r.place || ''
  if (r.time && !TIMES.includes(r.time)) $('.pc-tm', el).appendChild(h('<option selected value="' + esc(r.time) + '">' + esc(r.time) + '</option>'))
  el._end = r.end_date || ''
  return el
}
export async function pasteClassify(text) {
  text = String(text || '').trim()
  if (!text) return
  const local = analyze(text)
  const useAI = hasKey()
  let touched = false
  const body = h(`<div class="pc">
    <div class="pc-status muted small" data-st>${useAI ? '✨ AI가 정리하는 중… (규칙으로 먼저 읽은 결과입니다)' : '규칙으로 읽은 결과입니다. 고친 뒤 [등록]을 누르세요.'}</div>
    <div class="pc-list" data-list></div>
    <div class="row gap"><button class="btn sm" data-add>＋ 줄 추가</button><span class="grow"></span><button class="btn sm" data-ai hidden>AI 결과로 바꾸기</button></div>
    <details class="small"><summary>붙여넣은 글 보기</summary><pre class="pre scroll small">${esc(text)}</pre></details>
    ${useAI ? '' : '<p class="muted small">💡 [설정 → AI]에 Gemini API 키를 넣으면 붙여 넣자마자 AI가 여러 건으로 나눠 정리해 줍니다.</p>'}
  </div>`)
  const list = $('[data-list]', body)
  const fill = rows => { list.innerHTML = ''; rows.forEach(r => list.appendChild(rowEl(r))); touched = false }
  fill([local])
  list.addEventListener('input', () => { touched = true })
  $('[data-add]', body).onclick = () => { list.appendChild(rowEl({ kind: '업무', title: '' })); touched = true }
  const result = openModal({
    title: '📥 붙여넣은 글 등록', body, wide: true,
    buttons: [{ label: '취소', value: null }, {
      label: '등록', kind: 'primary', onClick: b => {
        const rows = $$('.pc-row', b).filter(r => $('.pc-on', r).checked).map(r => ({
          kind: $('.pc-k', r).value, title: $('.pc-t', r).value.trim(), date: $('.pc-d', r).value, time: $('.pc-tm', r).value,
          place: $('.pc-p', r).value.trim(), prio: $('.pc-pr', r).value, end_date: r._end
        })).filter(r => r.title)
        if (!rows.length) { toast('등록할 항목을 골라 주세요.'); return false }
        return rows
      }
    }]
  })
  if (useAI) {
    const table = {}
    const st = $('[data-st]', body)
    generate({ system: AI_SYS(), contents: [{ role: 'user', parts: [textPart(maskKeep(text, table))] }], json: true, schema: AI_SCHEMA, temperature: 0.1, maxTokens: 2048 })
      .then(r => {
        let items = []
        try { items = (JSON.parse(r.text).items || []) } catch (e) { items = [] }
        items = items.filter(x => x && x.title).map(x => ({ ...x, title: unmask(x.title, table), place: unmask(x.place || '', table), date: /^\d{4}-\d{2}-\d{2}$/.test(x.date || '') ? x.date : '', time: /^\d{2}:\d{2}$/.test(x.time || '') ? x.time : '' }))
        if (!body.isConnected) return
        if (!items.length) { st.textContent = 'AI가 뽑을 항목을 찾지 못해 규칙으로 읽은 결과를 그대로 둡니다.'; return }
        const apply = () => { fill(items); st.textContent = '✨ AI가 ' + items.length + '건으로 정리했습니다. 확인 후 [등록]을 누르세요.'; $('[data-ai]', body).hidden = true }
        if (touched) { st.textContent = '✨ AI 결과(' + items.length + '건)가 왔습니다. 고치던 내용을 바꾸려면 [AI 결과로 바꾸기]를 누르세요.'; const btn = $('[data-ai]', body); btn.hidden = false; btn.onclick = apply } else apply()
      })
      .catch(e => { if (body.isConnected) st.textContent = 'AI 정리 실패: ' + e.message + ' — 규칙으로 읽은 결과로 등록할 수 있습니다.' })
  }
  const rows = await result
  if (!rows) return
  for (const r of rows) addItem(r.kind, { ...r, time: r.time || (r.kind === '마감' && r.date ? '18:00' : ''), body: text })
  toast(rows.length + '건 등록했습니다: ' + rows.map(r => r.kind).join('·'))
}

// ---------------- 홈 ----------------
export function renderHome(el) {
  const t = todayStr(), now = new Date()
  const overdue = live(state.deadlines.concat(state.tasks)).filter(x => x.date && x.date < t)
  const todaySc = live(state.schedules).filter(x => x.date === t || (x.end_date && x.date <= t && t <= x.end_date)).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'))
  const upSc = live(state.schedules).filter(x => { const d = parseDate(x.date); return d && x.date > t && diffDays(d, now) <= 7 }).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const week = live(state.deadlines).filter(x => { const d = parseDate(x.date); return d && diffDays(d, now) >= 0 && diffDays(d, now) <= 7 }).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const tasks = live(state.tasks).filter(x => !x.date || x.date >= t).sort((a, b) => (PR[a.prio] ?? 2) - (PR[b.prio] ?? 2))
  // 오늘 할 일: 오늘 일정 + 오늘(또는 지난 미완료) 마감·업무 + 날짜 없는 급한 업무, 오늘 완료한 것도 함께
  const todayList = []
  for (const [kind, arr] of [['일정', state.schedules], ['마감', state.deadlines], ['업무', state.tasks]]) {
    for (const x of arr) {
      if (x.hidden) continue
      let ok
      if (kind === '일정') ok = x.date === t || (x.end_date && x.date <= t && t <= x.end_date)
      else ok = (x.date && (x.date === t || (x.date < t && !x.done))) || (!x.date && ['긴급', '높음'].includes(x.prio) && !x.done)
      if (ok) todayList.push([kind, x])
    }
  }
  todayList.sort((a, b) => (a[1].done - b[1].done) || ((a[1].date === t) - (b[1].date === t)) * -1 || (a[1].time || '99').localeCompare(b[1].time || '99') || (PR[a[1].prio] ?? 2) - (PR[b[1].prio] ?? 2))
  const tmr = ymd(addDays(now, 1))
  const tmrN = [...state.schedules, ...state.deadlines, ...state.tasks].filter(x => !x.done && !x.hidden && x.date === tmr).length
  const doneN = todayList.filter(e => e[1].done).length
  const nm = (state.settings.userName || '').trim()
  el.innerHTML = ''
  const page = h(`<div class="page home">
    <div class="hero"><div><div class="hero-date">${now.getFullYear()}. ${now.getMonth() + 1}. ${now.getDate()}.(${weekdayKo(now)})</div>
      <h2>${esc(nm ? nm + ' ' + (state.settings.userCall || '선생님') : '오늘')}, 무엇부터 할까요?</h2>
      <div class="stats"><span><b>${todaySc.length}</b>오늘 일정</span><span><b>${week.length}</b>7일 안 마감</span><span><b>${tasks.length}</b>할 일</span><span class="${overdue.length ? 'red' : ''}"><b>${overdue.length}</b>기한 지남</span></div></div>
      <div class="hero-links pc-only">
        <button class="tile" data-go="gongmun"><span>📄</span><b>공문 작업실</b><small>AI 작성·수정·점검</small></button>
        <button class="tile" data-go="files"><span>🧰</span><b>파일 도구</b><small>용량 줄이기·PDF·합치기</small></button>
        <button class="tile" data-go="yeobi"><span>🚗</span><b>여비정산</b><small>출장문서 생성기</small></button>
      </div></div>
    <div class="card today-card"><div class="row between wrap gap"><h3>🔥 오늘 할 일 <span class="pill today-pill">${todayList.length - doneN}건 남음 · ${doneN}/${todayList.length} 완료 · 내일 ${tmrN}건</span></h3>
      <div class="progress"><i style="width:${todayList.length ? Math.round(doneN / todayList.length * 100) : 0}%"></i></div></div><div data-l="today"></div></div>
    <div class="card paste-card"><div class="row between"><h3>📥 붙여넣어 등록</h3><span class="muted small">공문·메신저 글을 붙여 넣으면 마감/일정/업무로 정리합니다 (Ctrl+Enter)</span></div>
      <textarea class="inp" rows="3" data-paste placeholder="예) 2027학년도 학교운동부 운영계획을 12. 18.(금)까지 업무관리시스템으로 제출하여 주시기 바랍니다."></textarea>
      <div class="row gap"><button class="btn primary" data-go-paste>정리해서 등록</button><button class="btn" data-new>＋ 직접 추가</button></div></div>
    <div class="grid2">
      <div class="card"><h3>📅 다가오는 일정 <small class="muted">내일부터 7일</small></h3><div data-l="sc"></div></div>
      <div class="card"><h3>⏰ 7일 안 마감</h3><div data-l="dl"></div></div>
      <div class="card"><h3>☑ 할 일</h3><div data-l="tk"></div></div>
      <div class="card"><h3>📝 최근 메모</h3><div data-l="ov"></div></div>
    </div>
    <div class="card"><h3>🤖 AI 바로가기</h3><div class="ai-links">${AI_SITES.map(s => '<a class="ai-link" style="--c:' + s.color + '" href="' + s.url + '" target="_blank" rel="noopener"><b>' + s.name + '</b><small>새 탭에서 열기</small></a>').join('')}</div></div>
  </div>`)
  el.appendChild(page)
  const fill = (key, arr, kind, empty) => {
    const box = $('[data-l=' + key + ']', page)
    if (!arr.length) { box.innerHTML = '<p class="muted small">' + empty + '</p>'; return }
    arr.slice(0, 8).forEach(x => box.appendChild(itemCard(x, typeof kind === 'function' ? kind(x) : kind, { body: false, showKind: typeof kind === 'function' })))
    if (arr.length > 8) box.appendChild(h('<p class="muted small">외 ' + (arr.length - 8) + '건</p>'))
  }
  const tbox = $('[data-l=today]', page)
  if (!todayList.length) tbox.innerHTML = '<p class="muted small">오늘 할 일이 없습니다. 붙여넣어 등록하거나 [＋ 빠른 등록]을 눌러 보세요.</p>'
  todayList.forEach(([k, x]) => tbox.appendChild(itemCard(x, k, { body: false, showKind: true })))
  fill('sc', upSc, '일정', '다가오는 일정이 없습니다.')
  fill('dl', week, '마감', '7일 안 마감이 없습니다.')
  fill('tk', tasks.filter(x => !todayList.some(e => e[1] === x)), '업무', '할 일이 없습니다.')
  fill('ov', live(state.memos).sort((a, b) => (b.pinned - a.pinned) || String(b.ts).localeCompare(String(a.ts))).slice(0, 4), '메모', '메모가 없습니다.')
  $$('[data-go]', page).forEach(b => b.onclick = () => nav(b.dataset.go))
  const ta = $('[data-paste]', page)
  const go = () => { if (ta.value.trim()) { pasteClassify(ta.value); ta.value = '' } }
  $('[data-go-paste]', page).onclick = go
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) go() })
  $('[data-new]', page).onclick = () => editItem('업무', null)
}

// ---------------- 마감 · 업무 목록 ----------------
const listFilter = { 마감: { show: 'open', q: '' }, 업무: { show: 'open', q: '' } }
export function renderList(el, kind) {
  const f = listFilter[kind]
  const arr = state[KIND_KEY[kind]]
  el.innerHTML = ''
  const page = h(`<div class="page"><div class="page-head"><h2>${kind === '마감' ? '⏰ 마감' : '☑ 업무'}</h2></div>
    <div class="card addbar"><input class="inp grow" data-t placeholder="${kind === '마감' ? '제출할 것 (예: 운영계획 제출)' : '할 일 (예: 강사수당 품의)'}">
      <input type="date" class="inp" data-d><select class="inp" data-tm>${timeOpts(kind === '마감' ? '18:00' : '')}</select><select class="inp" data-p>${prioOpts('보통')}</select><button class="btn primary" data-add>추가</button></div>
    <div class="row gap filt"><div class="seg">${[['open', '진행'], ['done', '완료'], ['all', '전체']].map(([k, l]) => '<button data-s="' + k + '" class="' + (f.show === k ? 'on' : '') + '">' + l + '</button>').join('')}</div>
      <input class="inp" data-q placeholder="검색" value="${esc(f.q)}"><span class="grow"></span><button class="btn sm" data-clean>완료 항목 정리</button></div>
    <div data-list></div></div>`)
  el.appendChild(page)
  const add = () => {
    const t = $('[data-t]', page).value.trim()
    if (!t) return
    addItem(kind, { title: t, date: $('[data-d]', page).value, time: $('[data-tm]', page).value, prio: $('[data-p]', page).value })
    toast(kind + ' 등록: ' + clip(t, 30))
  }
  $('[data-add]', page).onclick = add
  $('[data-t]', page).addEventListener('keydown', e => { if (e.key === 'Enter') add() })
  $$('[data-s]', page).forEach(b => b.onclick = () => { f.show = b.dataset.s; renderList(el, kind) })
  const q = $('[data-q]', page)
  q.oninput = () => { f.q = q.value; draw() }
  $('[data-clean]', page).onclick = async () => {
    const n = arr.filter(x => x.done).length
    if (!n) return toast('완료 항목이 없습니다.')
    if (await confirmBox('완료된 ' + kind + ' ' + n + '건을 지울까요? (백업에는 남아 있습니다)', '지우기', true)) { state[KIND_KEY[kind]] = arr.filter(x => !x.done); save('clean') }
  }
  const draw = () => {
    const box = $('[data-list]', page)
    box.innerHTML = ''
    let list = arr.filter(x => !x.hidden && (f.show === 'all' || (f.show === 'done' ? x.done : !x.done)))
    if (f.q.trim()) list = list.filter(x => (x.title + ' ' + x.body + ' ' + x.place).includes(f.q.trim()))
    list.sort((a, b) => (a.done - b.done) || ((a.date || '9999') + (a.time || '99')).localeCompare((b.date || '9999') + (b.time || '99')) || (PR[a.prio] ?? 2) - (PR[b.prio] ?? 2))
    if (!list.length) box.innerHTML = '<p class="muted empty">항목이 없습니다.</p>'
    list.forEach(x => box.appendChild(itemCard(x, kind)))
  }
  draw()
}

// ---------------- 일정(달력) ----------------
let calMonth = null, calSel = null
export function renderSchedule(el) {
  const now = new Date()
  if (!calMonth) calMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  if (!calSel) calSel = todayStr()
  el.innerHTML = ''
  const y = calMonth.getFullYear(), m = calMonth.getMonth()
  const page = h(`<div class="page"><div class="page-head row between"><h2>📅 일정</h2>
    <div class="row gap"><button class="btn sm" data-prev>◀</button><b class="cal-title">${y}년 ${m + 1}월</b><button class="btn sm" data-next>▶</button><button class="btn sm" data-today>오늘</button><button class="btn sm" data-print>인쇄</button></div></div>
    <div class="cal-wrap"><div class="cal">${'일월화수목금토'.split('').map((d, i) => '<div class="cal-h' + (i === 0 ? ' sun' : i === 6 ? ' sat' : '') + '">' + d + '</div>').join('')}</div>
    <div class="cal-side card"><h3 data-seltitle></h3>
      <div class="addbar col"><input class="inp" data-t placeholder="일정 제목 (예: 학교체육 협의회)"><div class="row gap"><select class="inp" data-tm>${timeOpts('')}</select><input class="inp grow" data-pl placeholder="장소"></div>
      <div class="row gap wrap"><label class="small"><input type="checkbox" data-dl> 마감도 등록</label><span class="grow"></span><button class="btn sm" data-more>자세히</button><button class="btn primary sm" data-add>추가</button></div></div>
      <div data-day></div></div></div></div>`)
  el.appendChild(page)
  const cal = $('.cal', page)
  const first = new Date(y, m, 1)
  const start = addDays(first, -first.getDay())
  const t = todayStr()
  const byDay = {}
  const put = (ds, x, k) => { (byDay[ds] = byDay[ds] || []).push([k, x]) }
  for (const x of state.schedules) {
    if (x.hidden) continue
    if (x.end_date && x.end_date > x.date) { let d = parseDate(x.date); const e = parseDate(x.end_date); let n = 0; while (d <= e && n++ < 62) { put(ymd(d), x, '일정'); d = addDays(d, 1) } } else if (x.date) put(x.date, x, '일정')
  }
  for (const x of state.deadlines) if (x.date && !x.hidden) put(x.date, x, '마감')
  for (const x of state.tasks) if (x.date && !x.hidden) put(x.date, x, '업무')
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i), ds = ymd(d)
    if (i >= 35 && d.getMonth() !== m) break
    const items = (byDay[ds] || []).sort((a, b) => (a[1].time || '99').localeCompare(b[1].time || '99'))
    const cell = h('<div class="cal-d' + (d.getMonth() !== m ? ' out' : '') + (ds === t ? ' today' : '') + (ds === calSel ? ' sel' : '') + (d.getDay() === 0 ? ' sun' : d.getDay() === 6 ? ' sat' : '') + '"><span class="n">' + d.getDate() + '</span></div>')
    items.slice(0, 4).forEach(([k, x]) => cell.appendChild(h('<div class="ev k-' + k + (x.done ? ' done' : '') + '">' + esc((x.time ? x.time + ' ' : '') + x.title) + '</div>')))
    if (items.length > 4) cell.appendChild(h('<div class="ev more">+' + (items.length - 4) + '</div>'))
    cell.onclick = () => { calSel = ds; renderSchedule(el) }
    cell.ondblclick = () => editItem('일정', null, { date: ds })
    cal.appendChild(cell)
  }
  $('[data-seltitle]', page).textContent = dateLabel(calSel) + ' ' + (calSel === t ? '(오늘)' : '')
  const day = $('[data-day]', page)
  const its = byDay[calSel] || []
  if (!its.length) day.innerHTML = '<p class="muted small">이 날 항목이 없습니다. 위에서 추가하거나 달력 날짜를 두 번 누르세요.</p>'
  its.forEach(([k, x]) => day.appendChild(itemCard(x, k, { showKind: true, body: false })))
  $('[data-prev]', page).onclick = () => { calMonth = new Date(y, m - 1, 1); renderSchedule(el) }
  $('[data-next]', page).onclick = () => { calMonth = new Date(y, m + 1, 1); renderSchedule(el) }
  $('[data-today]', page).onclick = () => { calMonth = new Date(now.getFullYear(), now.getMonth(), 1); calSel = t; renderSchedule(el) }
  $('[data-print]', page).onclick = () => window.print()
  const add = () => {
    const ti = $('[data-t]', page).value.trim()
    if (!ti) return
    const sc = addItem('일정', { title: ti, date: calSel, time: $('[data-tm]', page).value, place: $('[data-pl]', page).value.trim() })
    if ($('[data-dl]', page).checked) { const dl = addItem('마감', { title: ti, date: calSel, time: sc.time || '18:00', place: sc.place, link_id: sc.id }); sc.link_id = dl.id; save('link') }
    toast('일정 등록: ' + clip(ti, 30))
  }
  $('[data-add]', page).onclick = add
  $('[data-t]', page).addEventListener('keydown', e => { if (e.key === 'Enter') add() })
  $('[data-more]', page).onclick = () => editItem('일정', null, { date: calSel, title: $('[data-t]', page).value })
}

// ---------------- 메모 ----------------
let memoImgs = []
registerHook('toMemo', async files => {
  const names = []
  for (const f of files) names.push(await saveImage(f))
  addItem('메모', { title: '사진 메모 ' + names.length + '장', images: names })
  toast('메모로 저장했습니다.')
  nav('memo')
})
async function saveImage(file) {
  const r = await shrinkImage(file, 1600, 0.85, false)
  const name = 'img_web_' + newId('m')
  await imgPut(name, r.blob)
  return name
}
export function renderMemo(el) {
  el.innerHTML = ''
  const page = h(`<div class="page"><div class="page-head"><h2>📝 메모</h2></div>
    <div class="card"><input class="inp" data-t placeholder="제목 (비우면 첫 줄)"><textarea class="inp" rows="4" data-b placeholder="메모 내용 · 이미지는 Ctrl+V 또는 끌어 놓기"></textarea>
      <div class="thumbs" data-th></div><div class="row gap"><button class="btn sm" data-img>🖼 이미지</button><span class="grow"></span><button class="btn primary" data-add>저장</button></div></div>
    <div class="row gap filt"><input class="inp" data-q placeholder="검색"></div><div data-list class="memo-grid"></div></div>`)
  el.appendChild(page)
  const th = $('[data-th]', page)
  const drawTh = async () => {
    th.innerHTML = ''
    for (const n of memoImgs) { const b = await imgGet(n); if (!b) continue; const w = h('<span class="th"><img><button class="icon-btn">✕</button></span>'); $('img', w).src = URL.createObjectURL(b); $('button', w).onclick = () => { memoImgs = memoImgs.filter(x => x !== n); imgDel(n); drawTh() }; th.appendChild(w) }
  }
  const addImgs = async fs => { for (const f of fs) if ((f.type || '').startsWith('image/')) memoImgs.push(await saveImage(f)); drawTh() }
  const b = $('[data-b]', page)
  b.addEventListener('paste', e => { const fs = Array.from(e.clipboardData.files || []); if (fs.length) { e.preventDefault(); addImgs(fs) } })
  b.addEventListener('drop', e => { const fs = Array.from(e.dataTransfer.files || []); if (fs.length) { e.preventDefault(); e.stopPropagation(); addImgs(fs) } })
  $('[data-img]', page).onclick = async () => addImgs(await pickFiles('image/*'))
  $('[data-add]', page).onclick = () => {
    const body = b.value.trim()
    const title = $('[data-t]', page).value.trim() || clip(firstLine(body), 50) || (memoImgs.length ? '사진 메모 ' + memoImgs.length + '장' : '')
    if (!title) return
    addItem('메모', { title, body, images: memoImgs.slice(), pinned: false })
    memoImgs = []
    toast('메모 저장')
  }
  drawTh()
  const draw = () => {
    const box = $('[data-list]', page)
    box.innerHTML = ''
    const q = $('[data-q]', page).value.trim()
    const list = state.memos.filter(x => !q || (x.title + x.body).includes(q)).sort((a, b2) => (b2.pinned - a.pinned) || String(b2.ts).localeCompare(String(a.ts)))
    if (!list.length) box.innerHTML = '<p class="muted empty">메모가 없습니다.</p>'
    for (const x of list) {
      const c = itemCard(x, '메모')
      const pin = h('<button class="icon-btn" title="고정">' + (x.pinned ? '📌' : '📍') + '</button>')
      pin.onclick = () => { x.pinned = !x.pinned; save('pin') }
      const cp = h('<button class="icon-btn" title="복사">⧉</button>')
      cp.onclick = async () => { await copyText(x.body || x.title); toast('복사했습니다.') }
      $('.item-side', c).prepend(pin, cp)
      if (x.body) $('.item-body', c).textContent = clip(x.body, 400)
      box.appendChild(c)
    }
  }
  $('[data-q]', page).oninput = draw
  draw()
}

// ---------------- 자주 쓰는 문구 ----------------
export function renderSnippets(el) {
  el.innerHTML = ''
  const page = h(`<div class="page"><div class="page-head"><h2>📌 자주 쓰는 문구</h2><p class="muted">누르면 바로 복사됩니다.</p></div>
    <div class="card"><input class="inp" data-t placeholder="이름 (예: 협조 끝맺음)"><textarea class="inp" rows="3" data-b placeholder="문구"></textarea><div class="row"><span class="grow"></span><button class="btn primary" data-add>저장</button></div></div>
    <div class="row gap filt"><input class="inp" data-q placeholder="검색"></div><div data-list class="snip-grid"></div></div>`)
  el.appendChild(page)
  $('[data-add]', page).onclick = () => {
    const body = $('[data-b]', page).value.trim()
    if (!body) return
    state.snippets.push({ id: newId('sn'), title: $('[data-t]', page).value.trim() || clip(body, 30), body, pinned: false, used: 0, ts: nowStamp() })
    save('snip'); toast('문구 저장')
  }
  const draw = () => {
    const box = $('[data-list]', page)
    box.innerHTML = ''
    const q = $('[data-q]', page).value.trim()
    const list = state.snippets.filter(x => !q || (x.title + x.body).includes(q)).sort((a, b) => (b.pinned - a.pinned) || (b.used || 0) - (a.used || 0))
    if (!list.length) box.innerHTML = '<p class="muted empty">문구가 없습니다.</p>'
    for (const x of list) {
      const c = h('<div class="snip"><div class="snip-t"></div><div class="snip-b"></div><div class="row gap"><small class="muted">' + (x.used || 0) + '회</small><span class="grow"></span><button class="icon-btn" data-p>' + (x.pinned ? '📌' : '📍') + '</button><button class="icon-btn" data-e>✎</button><button class="icon-btn" data-d>🗑</button></div></div>')
      $('.snip-t', c).textContent = x.title
      $('.snip-b', c).textContent = x.body
      c.onclick = async e => { if (e.target.closest('button')) return; await copyText(x.body); x.used = (x.used || 0) + 1; save('snip-use'); toast('복사: ' + clip(x.title, 20)) }
      $('[data-p]', c).onclick = () => { x.pinned = !x.pinned; save('snip') }
      $('[data-d]', c).onclick = async () => { if (await confirmBox('이 문구를 지울까요?', '지우기', true)) { state.snippets.splice(state.snippets.indexOf(x), 1); save('snip') } }
      $('[data-e]', c).onclick = async () => {
        const bd = h('<div class="form"><label class="lbl">이름</label><input class="inp" data-t><label class="lbl">문구</label><textarea class="inp" rows="6" data-b></textarea></div>')
        $('[data-t]', bd).value = x.title; $('[data-b]', bd).value = x.body
        const r = await openModal({ title: '문구 고치기', body: bd, buttons: [{ label: '취소', value: null }, { label: '저장', kind: 'primary', onClick: b => ({ t: $('[data-t]', b).value, b: $('[data-b]', b).value }) }] })
        if (r) { x.title = r.t; x.body = r.b; save('snip') }
      }
      box.appendChild(c)
    }
  }
  $('[data-q]', page).oninput = draw
  draw()
}

// ---------------- 연락처 ----------------
const CF = [['name', '이름'], ['org', '기관'], ['dept', '부서'], ['rank', '직위'], ['mobile', '휴대전화'], ['office', '사무실'], ['email', '이메일'], ['addr', '주소'], ['memo', '비고']]
const ALIAS = {
  name: ['이름', '성명', '담당자', '성함', 'name'], org: ['기관', '학교', '소속', '기관명', '학교명'], dept: ['부서', '과', '팀', '부서명'], rank: ['직위', '직급', '직책'],
  mobile: ['휴대전화', '휴대폰', '핸드폰', '휴대', '연락처', 'mobile'], office: ['사무실', '전화', '내선', '직통', '유선'], email: ['이메일', '메일', 'email', '전자우편'], addr: ['주소'], memo: ['비고', '메모']
}
function matchHeader(n) {
  const k = String(n || '').replace(/\s+/g, '').toLowerCase()
  for (const [f, al] of Object.entries(ALIAS)) if (al.some(a => k === a.toLowerCase())) return f
  for (const [f, al] of Object.entries(ALIAS)) if (al.some(a => k.includes(a.toLowerCase()))) return f
  return null
}
function parseTable(text) {
  const sep = text.includes('\t') ? '\t' : ','
  const rows = text.replace(/\r/g, '').split('\n').filter(l => l.trim()).map(l => {
    if (sep === '\t') return l.split('\t')
    const out = []; let cur = '', q = false
    for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(cur); cur = '' } else cur += ch }
    out.push(cur); return out
  })
  if (!rows.length) return []
  const map = rows[0].map(matchHeader)
  if (!map.some(Boolean)) return []
  return rows.slice(1).map(r => { const c = { id: newId('ct'), fav: false }; CF.forEach(([k]) => (c[k] = '')); map.forEach((f, i) => { if (f && r[i] != null) c[f] = (c[f] ? c[f] + ' ' : '') + r[i].trim() }); return c }).filter(c => c.name || c.mobile || c.office)
}
export function renderContacts(el) {
  el.innerHTML = ''
  const page = h(`<div class="page"><div class="page-head"><h2>👥 연락처</h2></div>
    <div class="row gap filt"><input class="inp grow" data-q placeholder="이름·기관·부서·번호 검색"><button class="btn primary" data-add>＋ 추가</button><button class="btn" data-imp>엑셀 붙여넣기·CSV 불러오기</button><button class="btn" data-exp>CSV 내보내기</button></div>
    <div class="card tablewrap"><table class="tbl"><thead><tr><th>★</th>${CF.slice(0, 7).map(([, l]) => '<th>' + l + '</th>').join('')}<th></th></tr></thead><tbody></tbody></table></div></div>`)
  el.appendChild(page)
  const draw = () => {
    const q = $('[data-q]', page).value.trim()
    const tb = $('tbody', page)
    tb.innerHTML = ''
    const list = state.contacts.filter(c => !q || CF.some(([k]) => String(c[k] || '').includes(q))).sort((a, b) => (b.fav - a.fav) || String(a.name).localeCompare(String(b.name), 'ko'))
    for (const c of list) {
      const tr = h('<tr><td><button class="icon-btn">' + (c.fav ? '★' : '☆') + '</button></td>' + CF.slice(0, 7).map(([k]) => '<td class="' + (['mobile', 'office', 'email'].includes(k) ? 'cp' : '') + '" data-k="' + k + '">' + esc(c[k] || '') + '</td>').join('') + '<td><button class="icon-btn" data-e>✎</button><button class="icon-btn" data-d>🗑</button></td></tr>')
      $('button', tr).onclick = () => { c.fav = !c.fav; save('ct') }
      $$('.cp', tr).forEach(td => td.onclick = async () => { if (td.textContent) { await copyText(td.textContent); toast('복사: ' + td.textContent) } })
      $('[data-e]', tr).onclick = () => editContact(c)
      $('[data-d]', tr).onclick = async () => { if (await confirmBox(c.name + ' 연락처를 지울까요?', '지우기', true)) { state.contacts.splice(state.contacts.indexOf(c), 1); save('ct') } }
      tb.appendChild(tr)
    }
    if (!list.length) tb.innerHTML = '<tr><td colspan="9" class="muted empty">연락처가 없습니다.</td></tr>'
  }
  $('[data-q]', page).oninput = draw
  $('[data-add]', page).onclick = () => editContact(null)
  $('[data-exp]', page).onclick = () => {
    const rows = [CF.map(x => x[1])].concat(state.contacts.map(c => CF.map(([k]) => '"' + String(c[k] || '').replace(/"/g, '""') + '"')))
    download(new Blob(['﻿' + rows.map(r => r.join(',')).join('\r\n')], { type: 'text/csv' }), '연락처_' + todayStr() + '.csv')
  }
  $('[data-imp]', page).onclick = async () => {
    const bd = h('<div><p class="muted small">엑셀에서 머리줄(이름·기관·부서·휴대전화…)까지 포함해 복사한 뒤 아래에 붙여 넣거나, CSV 파일을 고르세요.</p><textarea class="inp" rows="8" style="width:100%"></textarea><button class="btn sm">CSV 파일 고르기</button></div>')
    $('button', bd).onclick = async () => { const f = await pickFiles('.csv,.txt', false); if (f[0]) { let t = await f[0].text(); if (t.includes('�')) t = new TextDecoder('euc-kr').decode(await f[0].arrayBuffer()); $('textarea', bd).value = t } }
    const txt = await openModal({ title: '연락처 불러오기', body: bd, wide: true, buttons: [{ label: '취소', value: null }, { label: '불러오기', kind: 'primary', onClick: b => $('textarea', b).value }] })
    if (!txt) return
    const rows = parseTable(txt)
    if (!rows.length) return toast('머리줄(이름·전화 등)을 찾지 못했습니다.', 4000)
    state.contacts.push(...rows); save('ct'); toast(rows.length + '명 불러왔습니다.')
  }
  draw()
}
async function editContact(c) {
  const bd = h('<div class="form grid2f">' + CF.map(([k, l]) => '<div><label class="lbl">' + l + '</label><input class="inp" data-k="' + k + '"></div>').join('') + '</div>')
  CF.forEach(([k]) => ($('[data-k=' + k + ']', bd).value = c ? c[k] || '' : ''))
  const r = await openModal({ title: c ? '연락처 고치기' : '연락처 추가', body: bd, wide: true, buttons: [{ label: '취소', value: null }, { label: '저장', kind: 'primary', onClick: b => Object.fromEntries(CF.map(([k]) => [k, $('[data-k=' + k + ']', b).value.trim()])) }] })
  if (!r) return
  if (!r.name && !r.mobile && !r.office) return toast('이름이나 번호를 넣어 주세요.')
  if (c) Object.assign(c, r); else state.contacts.push({ id: newId('ct'), fav: false, ...r })
  save('ct')
}

// ---------------- 여비정산 ----------------
export const YEOBI_URL = 'https://heatlove-1.github.io/yeobi-app/'
export function renderYeobi(el) {
  el.innerHTML = ''
  const page = h(`<div class="page yeobi"><div class="page-head row between"><div><h2>🚗 여비정산 · 출장문서 생성기</h2><p class="muted small">아래 화면에서 바로 쓰거나, 새 탭으로 크게 여세요. (데이터는 여비정산 앱 쪽에 따로 저장됩니다)</p></div>
    <a class="btn primary" href="${YEOBI_URL}" target="_blank" rel="noopener">새 탭에서 열기 ↗</a></div>
    <iframe class="yeobi-frame" src="${YEOBI_URL}" title="여비정산 출장문서 생성기" loading="lazy" allow="clipboard-write"></iframe></div>`)
  el.appendChild(page)
}
