// 화면 비서(아바타): 켜기/끄기, 말풍선 브리핑, 파일을 끌어 놓으면 작업 선택
import { h, $, esc, todayStr, parseDate, diffDays, dateLabel, clip } from './util.js'
import { state, save } from './store.js'
import { openFileActions } from './filetools.js'
import { AI_SITES } from './ai.js'
import { AVATAR_NAMES } from './config.js'
export const avatarName = () => (state.settings.avatarName || '').trim() || AVATAR_NAMES[state.settings.avatarChar === 'f' ? 'f' : 'm']

let root = null, img = null, bubble = null, panel = null
let expr = 'normal', hold = 0, timer = null
const IDLE = ['normal', 'normal', 'normal', 'think', 'coffee', 'note', 'search', 'ok', 'happy']
const src = e => 'assets/avatar/' + (state.settings.avatarChar === 'f' ? 'f' : 'm') + '_' + e + '.png'
let nav = () => {}
export function setNavigator(fn) { nav = fn }

export function initAvatar() {
  root = h(`<div id="avatar" title="클릭: 오늘 브리핑 · 파일을 끌어 놓으면 변환·합치기">
    <div class="av-bubble" hidden></div>
    <div class="av-drop-hint">여기에 놓기</div>
    <img class="av-img" alt="비서" draggable="false">
    <div class="av-shadow"></div>
  </div>`)
  document.body.appendChild(root)
  img = $('.av-img', root)
  bubble = $('.av-bubble', root)
  // 미리 불러 두기
  for (const e of ['normal', 'normal_b', 'happy', 'wave', 'point', 'surprise', 'ok', 'think']) { const i = new Image(); i.src = src(e) }
  setExpr('wave', 2500)
  // 위치 이동(끌기)
  let drag = null
  img.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, r: root.getBoundingClientRect(), moved: false }
    img.setPointerCapture(e.pointerId)
  })
  img.addEventListener('pointermove', e => {
    if (!drag) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true
    if (drag.moved) {
      const right = Math.max(0, window.innerWidth - (drag.r.right + dx))
      const bottom = Math.max(0, window.innerHeight - (drag.r.bottom + dy))
      root.style.right = Math.min(window.innerWidth - 80, right) + 'px'
      root.style.bottom = Math.min(window.innerHeight - 80, bottom) + 'px'
    }
  })
  img.addEventListener('pointerup', () => {
    if (drag && !drag.moved) togglePanel()
    else if (drag) { state.settings.avatarPos = { right: root.style.right, bottom: root.style.bottom }; save('settings') }
    drag = null
  })
  img.addEventListener('mouseenter', () => { if (!hold) setExpr('happy', 1200); root.classList.add('hop'); setTimeout(() => root.classList.remove('hop'), 500) })
  // 파일 끌어 놓기
  let dc = 0
  root.addEventListener('dragenter', e => { e.preventDefault(); dc++; root.classList.add('dropping'); setExpr('surprise', 99999) })
  root.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy' })
  root.addEventListener('dragleave', () => { dc = Math.max(0, dc - 1); if (!dc) { root.classList.remove('dropping'); hold = 0; setExpr('normal') } })
  root.addEventListener('drop', e => {
    e.preventDefault(); e.stopPropagation()
    dc = 0; root.classList.remove('dropping'); hold = 0
    const files = Array.from(e.dataTransfer.files || [])
    if (files.length) { setExpr('ok', 2000); say('파일 ' + files.length + '개를 받았어요. 무엇을 할까요?', 4); openFileActions(files) }
    else {
      const t = e.dataTransfer.getData('text/plain')
      if (t && t.trim()) { setExpr('note', 2000); window.dispatchEvent(new CustomEvent('desk:paste', { detail: t })) }
    }
  })
  applyAvatar()
  clearInterval(timer)
  timer = setInterval(tick, 900)
  setTimeout(() => greet(), 1200)
}

export function applyAvatar() {
  if (!root) return
  root.hidden = !state.settings.avatarOn
  const p = state.settings.avatarPos
  if (p) { root.style.right = p.right; root.style.bottom = p.bottom }
  img.src = src(expr)
  if (!state.settings.avatarOn && panel) closePanel()
}
export function setAvatarOn(on) {
  state.settings.avatarOn = on
  save('settings')
  applyAvatar()
  if (on) { setExpr('wave', 2500); say(call() + ', 다시 왔어요!', 4) }
}
function call() {
  const n = (state.settings.userName || '').trim()
  return n ? n + ' ' + (state.settings.userCall || '선생님') : (state.settings.userCall || '선생님')
}
export function setExpr(e, ms = 0) {
  expr = e
  if (img) img.src = src(e)
  hold = ms ? Date.now() + ms : 0
}
let lastIdle = 0, blinkAt = Date.now() + 3000
function tick() {
  if (!root || root.hidden) return
  const now = Date.now()
  if (hold && now < hold) return
  if (hold && now >= hold) { hold = 0; setExpr('normal') }
  if (now > blinkAt && expr === 'normal') { img.src = src('normal_b'); setTimeout(() => { if (expr === 'normal') img.src = src('normal') }, 180); blinkAt = now + 2500 + Math.random() * 4000 }
  if (now - lastIdle > 25000) {
    lastIdle = now
    const c = counts()
    const e = c.overdue ? 'worry' : IDLE[Math.floor(Math.random() * IDLE.length)]
    if (e !== 'normal') setExpr(e, 3500)
  }
}
export function say(text, sec = 6) {
  if (!bubble || root.hidden) return
  bubble.innerHTML = esc(text).replace(/\n/g, '<br>')
  bubble.hidden = false
  clearTimeout(bubble._t)
  bubble._t = setTimeout(() => (bubble.hidden = true), sec * 1000)
  setExpr(Math.random() < 0.5 ? 'point' : 'normal_t', Math.min(3000, sec * 1000))
}

function counts() {
  const t = todayStr(), today = new Date()
  const live = a => a.filter(x => !x.done && !x.hidden)
  const dl = live(state.deadlines), sc = live(state.schedules), tk = live(state.tasks)
  return {
    overdue: dl.filter(x => x.date && x.date < t).length + tk.filter(x => x.date && x.date < t).length,
    todayDl: dl.filter(x => x.date === t),
    todaySc: sc.filter(x => x.date === t || (x.end_date && x.date <= t && t <= x.end_date)),
    soon: dl.filter(x => { const d = parseDate(x.date); return d && diffDays(d, today) > 0 && diffDays(d, today) <= 3 }),
    tasks: tk.filter(x => !x.date || x.date <= t)
  }
}
function greet() {
  const c = counts()
  const hr = new Date().getHours()
  const hi = hr < 11 ? '좋은 아침이에요' : hr < 17 ? '안녕하세요' : '오늘도 수고 많으셨어요'
  let msg = call() + ', ' + hi + '!'
  const bits = []
  if (c.todaySc.length) bits.push('오늘 일정 ' + c.todaySc.length + '건')
  if (c.todayDl.length) bits.push('오늘 마감 ' + c.todayDl.length + '건')
  if (c.overdue) bits.push('기한 지난 일 ' + c.overdue + '건')
  if (bits.length) msg += '\n' + bits.join(' · ') + ' 있어요.'
  else msg += '\n파일을 저한테 끌어 놓으면 변환·합치기를 도와드려요.'
  say(msg, 8)
  if (c.overdue) setTimeout(() => setExpr('worry', 3000), 8200)
}

function row(x, kind) {
  const meta = [kind, x.date ? dateLabel(x.date) : '', x.time || '', x.place || ''].filter(Boolean).join(' · ')
  return '<div class="av-row" data-id="' + esc(x.id) + '"><button class="chk" data-done title="완료">✓</button><div><b>' + esc(clip(x.title, 34)) + '</b><small>' + esc(meta) + '</small></div></div>'
}
function togglePanel() { if (panel) closePanel(); else openPanel() }
function closePanel() { if (panel) { panel.remove(); panel = null } }
export function openPanel() {
  closePanel()
  const c = counts()
  const t = todayStr()
  const overdue = state.deadlines.concat(state.tasks).filter(x => !x.done && !x.hidden && x.date && x.date < t)
  panel = h(`<div class="av-panel">
    <div class="av-head"><img src="${src('wave')}" alt=""><div><b>${esc(avatarName())}</b><small>${esc(call())}의 오늘</small></div><button class="icon-btn" data-x>✕</button></div>
    <div class="av-body">
      ${overdue.length ? '<div class="av-sec warn">기한 지남 ' + overdue.length + '</div>' + overdue.slice(0, 5).map(x => row(x, state.deadlines.includes(x) ? '마감' : '업무')).join('') : ''}
      <div class="av-sec">오늘 일정 ${c.todaySc.length}</div>${c.todaySc.map(x => row(x, '일정')).join('') || '<p class="muted small">없음</p>'}
      <div class="av-sec">오늘 마감 ${c.todayDl.length}</div>${c.todayDl.map(x => row(x, '마감')).join('') || '<p class="muted small">없음</p>'}
      ${c.soon.length ? '<div class="av-sec">3일 안 마감 ' + c.soon.length + '</div>' + c.soon.map(x => row(x, '마감')).join('') : ''}
      <div class="av-sec">할 일 ${c.tasks.length}</div>${c.tasks.slice(0, 6).map(x => row(x, '업무')).join('') || '<p class="muted small">없음</p>'}
      <textarea class="inp av-in" rows="2" placeholder="여기에 공문·메시지를 붙여 넣으면 마감/일정/업무로 정리해요 (Ctrl+Enter)"></textarea>
      <div class="av-btns">
        <button class="btn sm" data-go="gongmun">📄 공문 작성</button><button class="btn sm" data-go="files">🧰 파일 도구</button>
        <button class="btn sm" data-go="yeobi">🚗 여비정산</button><button class="btn sm" data-go="schedule">📅 달력</button>
      </div>
      <div class="av-btns ai">${AI_SITES.map(s => '<a class="btn sm" target="_blank" rel="noopener" href="' + s.url + '" style="--c:' + s.color + '">' + s.name + '</a>').join('')}</div>
      <div class="av-foot"><label class="small"><input type="radio" name="avc" value="m"> 바이브</label><label class="small"><input type="radio" name="avc" value="f"> 비비</label><span class="grow"></span><button class="btn sm ghost" data-off>비서 끄기</button></div>
    </div></div>`)
  document.body.appendChild(panel)
  const r = root.getBoundingClientRect()
  panel.style.right = Math.max(8, window.innerWidth - r.right) + 'px'
  panel.style.bottom = Math.max(8, window.innerHeight - r.top + 6) + 'px'
  $('[data-x]', panel).onclick = closePanel
  panel.querySelectorAll('[data-done]').forEach(b => b.onclick = () => {
    const id = b.closest('[data-id]').dataset.id
    for (const k of ['deadlines', 'schedules', 'tasks']) { const it = state[k].find(x => x.id === id); if (it) { it.done = true; save('done') } }
    setExpr('ok', 2000); say('완료 처리했어요. 수고하셨어요!', 3); openPanel()
  })
  panel.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { nav(b.dataset.go); closePanel() })
  const ta = $('.av-in', panel)
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && ta.value.trim()) { window.dispatchEvent(new CustomEvent('desk:paste', { detail: ta.value })); closePanel() } })
  panel.querySelectorAll('[name=avc]').forEach(r2 => { r2.checked = r2.value === (state.settings.avatarChar || 'm'); r2.onchange = () => { state.settings.avatarChar = r2.value; save('settings'); applyAvatar(); setExpr('wave', 2000); openPanel() } })
  $('[data-off]', panel).onclick = () => setAvatarOn(false)
  setExpr('wave', 2000)
}
