// AD · Admin Desk — 화면 전환·저장·알림·끌어 놓기
import { $, $$, h, toast, todayStr, debounce, pad, clip } from './util.js'
import { state, load, onChange, flush } from './store.js'
import { applyTheme } from './theme.js'
import { initAvatar, setAvatarOn, setNavigator, say, setExpr } from './avatar.js'
import { renderHome, renderList, renderSchedule, renderMemo, renderSnippets, renderContacts, renderYeobi, setDeskNavigator, pasteClassify, undoSnooze } from './views/desk.js'
import { renderGongmun, setGmNavigator } from './views/gongmun.js'
import { renderSettings } from './views/settings.js'
import { renderFileTools, openFileActions } from './filetools.js'
import { AI_SITES } from './ai.js'
import { APP, IS_DEMO, fullName } from './config.js'
import { showLanding, hasStarted, onboarding, demoBanner } from './landing.js'
import { seedDemo } from './demo.js'
import { initAutoSync, handleConnectHash, onSyncStatus, syncNow, isConnected } from './sync.js'

const VIEWS = {
  home: { label: '홈', icon: '🏠', group: '', render: renderHome },
  deadline: { label: '마감', icon: '⏰', group: '업무', render: el => renderList(el, '마감'), badge: () => state.deadlines.filter(x => !x.done && x.date && x.date <= todayStr()).length },
  schedule: { label: '일정', icon: '📅', group: '업무', render: renderSchedule },
  task: { label: '업무', icon: '☑', group: '업무', render: el => renderList(el, '업무') },
  memo: { label: '메모', icon: '📝', group: '업무', render: renderMemo },
  gongmun: { label: '공문 작업실', icon: '📄', group: '문서', render: renderGongmun, sticky: true },
  files: { label: '파일 도구', icon: '🧰', group: '문서', render: renderFileTools, sticky: true },
  yeobi: { label: '여비정산', icon: '🚗', group: '문서', render: renderYeobi, sticky: true },
  snippet: { label: '자주 쓰는 문구', icon: '📌', group: '자료', render: renderSnippets },
  contact: { label: '연락처', icon: '👥', group: '자료', render: renderContacts },
  settings: { label: '설정·백업', icon: '⚙', group: '관리', render: renderSettings, sticky: true }
}
let current = 'home'
// 폰(좁은 화면)에서는 공문 작업실·파일 도구를 빼고 아래 탭 막대를 씁니다.
export const IS_PHONE = window.matchMedia('(max-width: 820px)').matches && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)
const PHONE_HIDE = ['gongmun', 'files']
const TABS = [['home', '🏠', '홈'], ['schedule', '📅', '일정'], ['deadline', '⏰', '마감'], ['task', '☑', '업무'], ['memo', '📝', '메모']]
const main = () => $('#main')

function buildNav() {
  const nav = $('#nav')
  nav.innerHTML = ''
  let g = null
  for (const [k, v] of Object.entries(VIEWS)) {
    if (IS_PHONE && PHONE_HIDE.includes(k)) continue
    if (v.group !== g) { g = v.group; if (g) nav.appendChild(h('<div class="nav-group">' + g + '</div>')) }
    const b = h('<a class="nav-btn" href="#' + k + '" data-v="' + k + '"><span class="ni">' + v.icon + '</span><span class="nl">' + v.label + '</span><span class="badge" hidden></span></a>')
    nav.appendChild(b)
  }
  nav.appendChild(h('<div class="nav-group">AI 바로가기</div>'))
  for (const s of AI_SITES) nav.appendChild(h('<a class="nav-btn ext" style="--c:' + s.color + '" href="' + s.url + '" target="_blank" rel="noopener"><span class="ni dot"></span><span class="nl">' + s.name + ' ↗</span></a>'))
  nav.appendChild(h('<a class="nav-credit" href="' + APP.instaUrl + '" target="_blank" rel="noopener">✦ ' + APP.credit + '<small>' + fullName() + ' v' + APP.version + '</small></a>'))
  updateBadges()
  if (IS_PHONE && !document.getElementById('tabbar')) {
    document.body.classList.add('phone')
    const bar = h('<nav id="tabbar">' + TABS.map(([k, i, l]) => '<a href="#' + k + '" data-v="' + k + '"><span>' + i + '</span>' + l + '</a>').join('') + '</nav>')
    document.body.appendChild(bar)
  }
}
function updateBadges() {
  for (const [k, v] of Object.entries(VIEWS)) {
    const b = $('.nav-btn[data-v=' + k + '] .badge')
    if (!b || !v.badge) continue
    const n = v.badge()
    b.hidden = !n; b.textContent = n
  }
}
export function go(view) {
  if (!VIEWS[view] || (IS_PHONE && PHONE_HIDE.includes(view))) view = 'home'
  if (location.hash !== '#' + view) { location.hash = view; return }
  current = view
  $$('.nav-btn, #tabbar a').forEach(b => b.classList.toggle('on', b.dataset.v === view))
  document.title = VIEWS[view].label + ' · ' + fullName()
  main().scrollTop = 0
  VIEWS[view].render(main())
  document.body.classList.remove('nav-open')
}
const rerender = debounce(reason => {
  updateBadges()
  const v = VIEWS[current]
  if (v.sticky && !['import', 'restore'].includes(reason)) return
  const focus = document.activeElement && main().contains(document.activeElement) ? $$('#main input, #main textarea, #main select').indexOf(document.activeElement) : -1
  const sc = main().scrollTop
  v.render(main())
  main().scrollTop = sc
  if (focus >= 0) { const f = $$('#main input, #main textarea, #main select')[focus]; if (f) f.focus() }
}, 60)

function header() {
  const hd = $('#top')
  hd.innerHTML = `<button class="icon-btn menu" data-menu title="메뉴">☰</button>
    <a class="brand" href="#home"><img src="assets/icon.svg" alt=""><b>${APP.name}</b><span>${APP.sub}</span></a>
    <a class="made" href="${APP.instaUrl}" target="_blank" rel="noopener">${APP.credit}</a>
    <span class="grow"></span><span class="clock" data-clock></span>
    <button class="btn sm sync-btn" data-sync title="폰·PC 동기화" hidden>☁</button>
    <button class="btn sm" data-quick title="붙여넣어 등록 (Alt+N)">＋ 빠른 등록</button>
    <button class="btn sm" data-av title="화면 비서 켜기/끄기"></button>`
  $('[data-menu]', hd).onclick = () => document.body.classList.toggle('nav-open')
  const av = $('[data-av]', hd)
  const drawAv = () => { av.textContent = state.settings.avatarOn ? '🙋 비서 끄기' : '🙋 비서 켜기'; av.classList.toggle('on', !!state.settings.avatarOn) }
  av.onclick = () => { setAvatarOn(!state.settings.avatarOn); drawAv() }
  drawAv()
  $('[data-quick]', hd).onclick = quickAdd
  const sb = $('[data-sync]', hd)
  const drawSync = s => {
    sb.hidden = !isConnected()
    sb.className = 'btn sm sync-btn ' + (s ? s.state : '')
    sb.textContent = s && s.state === 'busy' ? '⟳ 동기화 중' : s && s.state === 'err' ? '☁ 동기화 오류' : '☁ 동기화됨'
    sb.title = s && s.msg ? s.msg : '마지막 동기화: ' + (state.settings.lastSync || '-') + ' (누르면 지금 동기화)'
  }
  sb.onclick = () => syncNow()
  onSyncStatus(drawSync); drawSync(null)
  const clock = $('[data-clock]', hd)
  const tick = () => { const d = new Date(); clock.textContent = (d.getMonth() + 1) + '. ' + d.getDate() + '.(' + '일월화수목금토'[d.getDay()] + ') ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) }
  tick(); setInterval(tick, 15000)
}
async function quickAdd() {
  const { openModal } = await import('./util.js')
  const body = h('<div><textarea class="inp" rows="6" style="width:100%" placeholder="공문·메시지를 붙여 넣거나 짧게 적으세요. 예) 금요일 15시 교육청 회의"></textarea></div>')
  const t = await openModal({ title: '빠른 등록', body, buttons: [{ label: '취소', value: null }, { label: '정리하기', kind: 'primary', onClick: b => $('textarea', b).value }] })
  if (t && t.trim()) pasteClassify(t)
}

// ---- 화면 어디에나 끌어 놓기 / 붙여넣기 ----
function globalDrop() {
  let dc = 0
  const ov = h('<div id="dropOverlay"><div>📂 놓으면 무엇을 할지 고를 수 있어요<br><small>한글 용량 줄이기 · PDF 변환 · 합치기 · 공문 참고 자료</small></div></div>')
  document.body.appendChild(ov)
  window.addEventListener('dragenter', e => { if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) { dc++; ov.classList.add('on') } })
  window.addEventListener('dragleave', () => { dc = Math.max(0, dc - 1); if (!dc) ov.classList.remove('on') })
  window.addEventListener('dragover', e => e.preventDefault())
  window.addEventListener('drop', e => {
    dc = 0; ov.classList.remove('on')
    const fs = Array.from(e.dataTransfer.files || [])
    if (fs.length) { e.preventDefault(); openFileActions(fs); return }
    // 글을 끌어 놓은 경우: 입력 칸이면 브라우저가 그대로 넣게 두고, 빈 화면이면 자동 분류 창을 엽니다.
    const t = e.target
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
    e.preventDefault()
    const txt = e.dataTransfer.getData('text/plain')
    if (txt && txt.trim().length > 2 && !document.querySelector('.modal-back')) pasteClassify(txt)
  })
  document.addEventListener('paste', e => {
    const t = e.target
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable || t.closest('[data-drop]'))) return
    if (document.querySelector('.modal-back')) return
    const fs = Array.from(e.clipboardData.files || [])
    if (fs.length) { e.preventDefault(); openFileActions(fs.map((f, i) => f.name === 'image.png' ? new File([f], '캡처_' + (i + 1) + '.png', { type: f.type }) : f)); return }
    const txt = e.clipboardData.getData('text')
    if (txt && txt.trim().length > 4) { e.preventDefault(); pasteClassify(txt) }
  })
  window.addEventListener('desk:paste', e => pasteClassify(e.detail))
}

// ---- 알림 ----
const fired = new Set(JSON.parse(sessionStorage.getItem('fired') || '[]'))
function notify(key, title, body) {
  if (fired.has(key)) return
  fired.add(key); sessionStorage.setItem('fired', JSON.stringify([...fired]))
  say(title + '\n' + body, 15)
  setExpr('alarm', 4000)
  if (state.settings.notify && 'Notification' in window && Notification.permission === 'granted') {
    try { new Notification(title, { body, icon: 'assets/icon.svg', tag: key }) } catch (e) { /* 무시 */ }
  }
}
function checkAlarms() {
  if (!state.settings.notify) return
  const now = new Date(), t = todayStr()
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const pre = +state.settings.preAlertMin || 0
  for (const x of state.schedules) {
    if (x.done || x.hidden || x.date !== t || !x.time) continue
    const [hh, mm] = x.time.split(':').map(Number)
    const m = hh * 60 + mm
    if (pre && nowMin >= m - pre && nowMin < m) notify('pre_' + x.id + t, '⏰ ' + (m - nowMin) + '분 뒤 일정', x.time + ' ' + clip(x.title, 40) + (x.place ? ' · ' + x.place : ''))
    if (nowMin >= m && nowMin < m + 2) notify('on_' + x.id + t, '📅 지금 일정', x.time + ' ' + clip(x.title, 40))
  }
  if (now.getHours() >= 9) {
    const dl = state.deadlines.filter(x => !x.done && !x.hidden && x.date === t)
    if (dl.length) notify('dl_' + t, '📌 오늘 마감 ' + dl.length + '건', dl.slice(0, 3).map(x => '· ' + clip(x.title, 30) + (x.time ? ' ' + x.time : '')).join('\n'))
  }
}

function boot() {
  header()
  buildNav()
  setNavigator(go); setDeskNavigator(go); setGmNavigator(go)
  initAvatar()
  globalDrop()
  onChange(reason => rerender(reason))
  window.addEventListener('hashchange', () => { if (location.hash === '#intro') return showLanding(() => go('home')); if (location.hash.startsWith('#sync=')) return handleConnectHash(location.hash); go(location.hash.slice(1)) })
  window.addEventListener('beforeunload', () => { flush() })
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush() })
  document.addEventListener('keydown', e => {
    if (e.altKey && e.key.toLowerCase() === 'n') { e.preventDefault(); quickAdd() }
    const t = e.target
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA'))) { if (undoSnooze()) e.preventDefault() }
  })
  const first = location.hash.slice(1)
  go(first && first !== 'intro' ? first : 'home')
  checkAlarms(); setInterval(checkAlarms, 30000)
  // 날짜가 바뀌면 화면을 새로 그립니다.
  let day = todayStr()
  setInterval(() => { if (todayStr() !== day) { day = todayStr(); rerender('day') } }, 60000)
}

window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__installPrompt = e })
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {})

async function start() {
  await load()
  applyTheme()
  if (IS_DEMO) {
    if (!state.settings.demoSeeded) { await seedDemo(); state.settings.demoSeeded = true; await flush() }
    demoBanner(async () => { await seedDemo(); state.settings.demoSeeded = true; await flush() })
    boot()
    return
  }
  const syncHash = location.hash.startsWith('#sync=') ? location.hash : ''
  if (syncHash) localStorage.setItem('admin_desk_started', '1')
  const begin = async () => {
    if (!$('#top').children.length) { boot(); initAutoSync(onChange) }
    if (syncHash) await handleConnectHash(syncHash)
    if (!state.settings.onboarded) setTimeout(() => onboarding(go), 300)
  }
  if (!hasStarted() || location.hash === '#intro') showLanding(begin)
  else begin()
}
start().catch(e => { console.error(e); document.body.appendChild(h('<pre class="fatal"></pre>')).textContent = '시작하지 못했습니다: ' + e.message })
