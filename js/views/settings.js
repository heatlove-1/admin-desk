// 설정 · 백업
import { h, $, $$, esc, toast, download, pickFiles, confirmBox, todayStr, openModal } from '../util.js'
import { state, save, exportObject, importObject, listBackups, applyData, flush } from '../store.js'
import { MODEL_CATALOG, hasKey, generate, textPart } from '../ai.js'
import { applyAvatar, setAvatarOn } from '../avatar.js'
import { THEMES, applyTheme } from '../theme.js'
import { APP, IS_DEMO, fullName } from '../config.js'
import * as SY from '../sync.js'
import { imgPut, kvSet } from '../store.js'
import { shrinkImage, newId, copyText } from '../util.js'

export function renderSettings(el) {
  const s = state.settings
  el.innerHTML = ''
  const page = h(`<div class="page settings"><div class="page-head"><h2>⚙ 설정</h2></div>
  <div class="grid2">
   <div class="card"><h3>👤 사용자 · 비서</h3>
     <div class="two"><div><label class="lbl">이름</label><input class="inp" data-s="userName" placeholder="예: 길동"></div><div><label class="lbl">부르는 말</label><input class="inp" data-s="userCall" placeholder="선생님 / 장학사님"></div></div>
     <label class="lbl">소속·부서</label><input class="inp" data-s="userDept" placeholder="예: 인성체육급식과">
     <label class="row gap"><input type="checkbox" data-c="avatarOn"> 화면 비서(아바타) 켜기</label>
     <div class="two"><div><label class="lbl">캐릭터</label><select class="inp" data-s="avatarChar"><option value="m">남 · 바이브</option><option value="f">여 · 비비</option></select></div><div><label class="lbl">비서 이름 <small>(비우면 바이브·비비)</small></label><input class="inp" data-s="avatarName" placeholder="바이브 / 비비"></div></div>
     <button class="btn sm" data-avreset>비서 위치 처음대로</button>
     <p class="muted small">이름은 이 브라우저에만 저장되고 AI에는 보내지 않습니다.</p></div>
   <div class="card"><h3>🎨 화면</h3>
     <label class="lbl">테마</label><div class="themes">${THEMES.map(t => '<button class="theme-sw" data-theme="' + t.key + '" style="--b:' + t.bg + ';--a:' + t.accent + ';--c:' + t.card + '" title="' + t.name + '"><i></i><span>' + t.name + '</span></button>').join('')}</div>
     <label class="lbl">글자 크기 <b data-fsv></b></label><input type="range" min="12" max="20" data-fs>
     <label class="row gap"><input type="checkbox" data-c="notify"> 일정·마감 알림 (이 탭이 열려 있을 때)</label>
     <div class="two"><div><label class="lbl">일정 미리 알림(분 전)</label><input type="number" class="inp" data-n="preAlertMin" min="0" max="120"></div></div></div>
   <div class="card"><h3>✨ AI (Gemini API)</h3>
     <p class="muted small">키는 이 브라우저에만 저장되고 백업 파일에는 들어가지 않습니다. 키가 없거나 호출이 막히면 [요청문 복사 → Gemini/Claude/ChatGPT]로 쓸 수 있습니다.</p>
     <label class="lbl">API 키 <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" class="small">키 받기 ↗</a></label>
     <div class="row gap"><input class="inp grow" type="password" data-s="geminiKey" autocomplete="off" placeholder="AIza…"><button class="btn sm" data-show>보기</button><button class="btn sm" data-test>연결 확인</button></div>
     <div class="two"><div><label class="lbl">기본 모델</label><input class="inp" list="models" data-s="model"></div><div><label class="lbl">대체 모델</label><input class="inp" list="models" data-s="fallbackModel"></div></div>
     <datalist id="models">${MODEL_CATALOG.map(([m, n]) => '<option value="' + m + '">' + n + '</option>').join('')}</datalist>
     <label class="row gap"><input type="checkbox" data-c="maskPersonal"> 휴대전화·이메일·주민번호는 가려서 보내고 결과에서 되살리기</label>
     <label class="lbl">발송 범위 문구 발신 약칭</label><input class="inp" data-s="gmSender" placeholder="시교육청"></div>
   <div class="card sync-card" data-synccard><h3>📱 폰·PC 동기화 <small class="muted">내 구글 드라이브에 보관</small></h3><div data-syncbody></div></div>
   <div class="card"><h3>💾 백업 · 옮기기</h3>
     <p class="muted small">모든 자료는 <b>이 PC의 이 브라우저</b>에만 저장됩니다. 다른 PC·브라우저로 옮기거나 지우기 전에는 백업 파일을 받아 두세요. 하루 한 번 자동 백업(7일치)도 브라우저 안에 남깁니다.</p>
     <div class="row gap wrap"><button class="btn primary" data-exp>백업 파일 받기</button><button class="btn" data-imp>백업 불러오기</button><button class="btn" data-auto>자동 백업에서 되살리기</button></div>
     <h4>데스크앱(Compact Desk)에서 옮겨 오기</h4>
     <p class="muted small">데스크앱 폴더의 <code>compact_desk_data.json</code>을 고르면 마감·일정·업무·메모·문구·연락처를 가져옵니다. (메모 사진 파일은 옮겨지지 않습니다)</p>
     <div class="row gap"><button class="btn" data-desk="merge">합쳐서 가져오기</button><button class="btn" data-desk="replace">바꿔서 가져오기</button></div>
     <p class="muted small" data-photonote></p><button class="btn" data-photos>🖼 데스크앱 메모 사진 가져오기</button>
     <p class="muted small" data-cnt></p></div>
   <div class="card" data-autostart><h3>🖥 컴퓨터 켤 때 자동으로 열기</h3>
     <p class="muted small">웹앱은 스스로 켜지지 못해서, 윈도우 '시작프로그램' 폴더에 바로가기를 넣어 두는 방식으로 켭니다.</p>
     <ol class="small steps">
       <li><button class="btn sm primary" data-shortcut>바로가기 파일 받기</button> (${esc(APP.name)}.url)</li>
       <li><b>Win + R</b> → <code>shell:startup</code> 입력 → 열린 폴더에 받은 파일을 옮겨 넣기</li>
       <li>다음부터 컴퓨터를 켜면 기본 브라우저로 자동으로 열립니다.</li></ol>
     <p class="small"><button class="btn sm" data-install>앱으로 설치(별도 창)</button> <span class="muted">크롬·엣지에서 설치하면 작업표시줄에 고정하고 따로 창으로 쓸 수 있습니다. 설치 후에는 시작프로그램 폴더에 설치된 앱 바로가기를 넣으면 됩니다.</span></p>
     <p class="small muted">한글 도우미도 켤 때 같이 실행하려면 <code>hangul_helper_실행.bat</code>의 바로가기를 같은 폴더에 넣으세요.</p>
     <details class="small"><summary>데스크앱과 달라지는 점</summary><p class="muted pre">· 알림은 이 화면(탭이나 설치한 앱 창)이 열려 있을 때 울립니다. 닫혀 있으면 울리지 않습니다.
· 트레이 아이콘·항상 위·창 투명도는 브라우저에서는 할 수 없습니다.
· 자료는 이 브라우저에만 저장됩니다. 다른 PC에서 쓰려면 백업 파일로 옮기세요.</p></details></div>
   <div class="card"><h3>ℹ ${esc(fullName())}</h3>
     <p>버전 ${APP.version}${IS_DEMO ? ' · <b>데모 체험 중</b>' : ''}</p>
     <p><a href="${APP.instaUrl}" target="_blank" rel="noopener">✦ ${esc(APP.credit)} · ${esc(APP.insta)}</a></p>
     <div class="row gap wrap"><a class="btn sm" href="#intro">소개 화면 보기</a><a class="btn sm" href="?demo=1#home" target="_blank" rel="noopener">데모 새 탭으로 열기</a></div></div>
  </div></div>`)
  el.appendChild(page)
  $$('[data-s]', page).forEach(i => {
    i.value = s[i.dataset.s] ?? ''
    i.addEventListener('change', () => { s[i.dataset.s] = i.value.trim(); if (SY.PROFILE_KEYS.includes(i.dataset.s)) { s.profileAt = new Date().toISOString(); save('profile') } else save('settings'); if (i.dataset.s.startsWith('avatar')) applyAvatar() })
  })
  $$('[data-c]', page).forEach(i => {
    i.checked = !!s[i.dataset.c]
    i.onchange = () => {
      if (i.dataset.c === 'avatarOn') return setAvatarOn(i.checked)
      s[i.dataset.c] = i.checked; save('settings')
      if (i.dataset.c === 'notify' && i.checked && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission()
    }
  })
  $$('[data-n]', page).forEach(i => { i.value = s[i.dataset.n]; i.onchange = () => { s[i.dataset.n] = +i.value || 0; save('settings') } })
  $('[data-avreset]', page).onclick = () => { delete s.avatarPos; save('settings'); const a = document.getElementById('avatar'); if (a) { a.style.right = ''; a.style.bottom = '' } }
  $$('[data-theme]', page).forEach(b => { b.classList.toggle('on', b.dataset.theme === s.theme); b.onclick = () => { s.theme = b.dataset.theme; save('settings'); applyTheme(); renderSettings(el) } })
  const fs = $('[data-fs]', page)
  fs.value = s.fontSize; $('[data-fsv]', page).textContent = s.fontSize + 'px'
  fs.oninput = () => { s.fontSize = +fs.value; $('[data-fsv]', page).textContent = fs.value + 'px'; applyTheme(); save('settings') }
  $('[data-show]', page).onclick = () => { const k = $('[data-s=geminiKey]', page); k.type = k.type === 'password' ? 'text' : 'password' }
  $('[data-test]', page).onclick = async () => {
    if (!hasKey()) return toast('키를 먼저 넣어 주세요.')
    toast('확인 중…')
    try { const r = await generate({ contents: [{ role: 'user', parts: [textPart('"연결됨" 한 단어로만 답하세요.')] }], maxTokens: 20 }); toast('✅ ' + r.model + ' 연결됨', 3500) } catch (e) { toast('❌ ' + e.message, 6000) }
  }
  $('[data-shortcut]', page).onclick = () => {
    const url = location.origin + location.pathname
    download(new Blob(['[InternetShortcut]\r\nURL=' + url + '\r\n'], { type: 'application/octet-stream' }), APP.name + '.url')
  }
  $('[data-install]', page).onclick = async () => {
    const ev = window.__installPrompt
    if (ev) { ev.prompt(); window.__installPrompt = null } else toast('주소창 오른쪽의 [설치] 아이콘(⊕)을 누르거나, 메뉴 ⋮ → [앱 설치]를 고르세요.', 6000)
  }
  drawSync(page)
  drawPhotos(page)
  const cnt = () => { $('[data-cnt]', page).textContent = '지금: 마감 ' + state.deadlines.length + ' · 일정 ' + state.schedules.length + ' · 업무 ' + state.tasks.length + ' · 메모 ' + state.memos.length + ' · 문구 ' + state.snippets.length + ' · 연락처 ' + state.contacts.length }
  cnt()
  $('[data-exp]', page).onclick = async () => { await flush(); download(new Blob([JSON.stringify(exportObject(), null, 1)], { type: 'application/json' }), 'AD_백업_' + todayStr() + '.json') }
  const imp = async mode => {
    const f = (await pickFiles('.json', false))[0]
    if (!f) return
    try {
      const d = JSON.parse(await f.text())
      if (mode === 'replace' && !(await confirmBox('지금 자료를 이 파일 내용으로 바꿀까요? (먼저 백업 파일을 받아 두기를 권합니다)', '바꾸기', true))) return
      const found = importObject(d, mode)
      toast('불러왔습니다: ' + found.length + '종류', 3500); cnt()
    } catch (e) { toast('불러오지 못했습니다: ' + e.message, 5000) }
  }
  $('[data-imp]', page).onclick = () => imp('replace')
  $$('[data-desk]', page).forEach(b => b.onclick = () => imp(b.dataset.desk))
  $('[data-auto]', page).onclick = async () => {
    const list = await listBackups()
    if (!list.length) return toast('자동 백업이 아직 없습니다.')
    const bd = h('<div>' + list.map((b, i) => '<div class="hrow"><div><b>' + esc(b.at) + '</b><small>마감 ' + b.data.deadlines.length + ' · 일정 ' + b.data.schedules.length + ' · 업무 ' + b.data.tasks.length + ' · 메모 ' + b.data.memos.length + '</small></div><button class="btn sm" data-i="' + i + '">되살리기</button></div>').join('') + '</div>')
    openModal({
      title: '자동 백업', body: bd, onOpen: (b, close) => $$('[data-i]', b).forEach(x => x.onclick = async () => {
        if (!(await confirmBox('이 시점으로 되돌릴까요?', '되돌리기', true))) return
        applyData(list[+x.dataset.i].data); save('restore'); close(null); toast('되살렸습니다.'); cnt()
      })
    })
  }
}

// ---------------- 폰·PC 동기화 카드 ----------------
function drawSync(page) {
  const box = $('[data-syncbody]', page)
  const s = state.settings
  if (IS_DEMO) { box.innerHTML = '<p class="muted small">데모에서는 동기화를 쓸 수 없습니다.</p>'; return }
  if (SY.isConnected()) {
    box.innerHTML = '<p>🟢 <b>연결됨</b> · 마지막 동기화 <span data-last>' + esc(s.lastSync || '-') + '</span></p>' +
      '<p class="muted small">고친 뒤 20초 안에, 켤 때, 5분마다 자동으로 맞춥니다. 메모 사진은 기기마다 따로 보관됩니다.</p>' +
      '<div class="row gap wrap"><button class="btn primary" data-now>지금 동기화</button><button class="btn" data-qr>📱 폰 연결 QR</button><button class="btn ghost" data-off>연결 끊기</button></div>'
    $('[data-now]', box).onclick = async () => { await SY.syncNow(); drawSync(page) }
    $('[data-qr]', box).onclick = () => SY.showConnectQR()
    $('[data-off]', box).onclick = async () => {
      if (!(await confirmBox('이 기기의 동기화 연결을 끊을까요? (자료는 이 기기와 구글 드라이브에 그대로 남습니다)', '끊기'))) return
      s.syncUrl = ''; s.lastSync = ''; await kvSet('syncBase', null); save('settings'); drawSync(page)
    }
    return
  }
  if (!s.syncKey) { s.syncKey = SY.newKey(); save('settings') }
  box.innerHTML = `<p class="muted small">PC와 폰에서 같은 마감·일정·업무·메모·문구·연락처를 보려면 한 번만 준비하면 됩니다(약 5분, 구글 계정 필요). 자료는 <b>내 구글 드라이브</b>에만 저장됩니다.</p>
    <ol class="steps small">
      <li><button class="btn sm primary" data-code>① 코드 복사</button> (내 비밀 열쇠가 들어 있는 코드)</li>
      <li><a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">② 구글 앱스크립트 새 프로젝트 열기 ↗</a> → 원래 있던 글을 지우고 <b>붙여넣기</b> → 💾 저장</li>
      <li>위쪽 함수 칸에서 <b>권한확인</b>을 고르고 <b>▶ 실행</b> → 권한 검토 → 내 계정 → (확인되지 않은 앱이면 <b>고급 → 이동</b>) → <b>허용</b><br><small class="muted">'OAuth client is not fully created yet'이 뜨면 구글이 준비 중인 것이라 5~10분 뒤 다시 ▶ 실행</small></li>
      <li>오른쪽 위 <b>배포 → 새 배포</b> → 톱니(⚙)에서 <b>웹 앱</b> → <b>실행: 나</b> · <b>액세스 권한: 모든 사용자</b> → <b>배포</b></li>
      <li>나온 <b>웹 앱 URL</b>을 복사해 아래에 붙여 넣고 [연결]</li></ol>
    <div class="row gap"><input class="inp grow" data-url placeholder="https://script.google.com/macros/s/…/exec"><button class="btn primary" data-connect>연결</button></div>
    <p class="muted small">※ '모든 사용자'로 열어도 비밀 열쇠가 맞아야만 자료를 읽고 쓸 수 있습니다.</p>`
  $('[data-code]', box).onclick = async () => { await copyText(SY.scriptCode(s.syncKey)); toast('코드를 복사했습니다. 앱스크립트 편집기에 붙여 넣으세요.', 4000) }
  $('[data-connect]', box).onclick = async () => {
    const url = $('[data-url]', box).value.trim()
    if (!/^https:\/\/script\.google(usercontent)?\.com\/.+/.test(url)) return toast('웹 앱 URL(https://script.google.com/macros/s/…/exec)을 넣어 주세요.', 4000)
    toast('연결 확인 중…')
    try {
      await SY.testConnection(url, s.syncKey)
      s.syncUrl = url; await kvSet('syncBase', null); save('settings')
      await SY.syncNow()
      drawSync(page)
      SY.showConnectQR()
    } catch (e) { toast('연결하지 못했습니다: ' + e.message, 7000) }
  }
}

// ---------------- 데스크앱 메모 사진 ----------------
function legacyItems() {
  const out = []
  for (const k of ['deadlines', 'schedules', 'tasks', 'memos']) for (const it of state[k]) if ((it.images_legacy || []).length) out.push(it)
  return out
}
function drawPhotos(page) {
  const items = legacyItems()
  const n = items.reduce((a, it) => a + it.images_legacy.length, 0)
  const note = $('[data-photonote]', page), btn = $('[data-photos]', page)
  note.textContent = n ? '옮겨 온 메모 가운데 사진 ' + n + '장이 아직 없습니다. 데스크앱 폴더의 compact_desk_images 폴더를 고르세요.' : '데스크앱 자료를 옮긴 뒤, 메모에 붙어 있던 사진도 가져올 수 있습니다(compact_desk_images 폴더).'
  btn.onclick = async () => {
    if (!legacyItems().length) return toast('먼저 데스크앱 자료(compact_desk_data.json)를 가져와 주세요.', 4000)
    const files = await new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.webkitdirectory = true; i.onchange = () => res(Array.from(i.files || [])); i.click() })
    if (!files.length) return
    const map = new Map(files.map(f => [f.name, f]))
    let done = 0, miss = 0
    toast('사진을 넣는 중…', 3000)
    for (const it of legacyItems()) {
      const left = []
      for (const name of it.images_legacy) {
        const f = map.get(String(name).split(/[\\/]/).pop())
        if (!f) { left.push(name); miss++; continue }
        try {
          const r = await shrinkImage(f, 1600, 0.85, false)
          const key = 'img_web_' + newId('m')
          await imgPut(key, r.blob)
          it.images = (it.images || []).concat(key); done++
        } catch (e) { left.push(name); miss++ }
      }
      if (left.length) it.images_legacy = left; else delete it.images_legacy
    }
    save('import')
    toast('사진 ' + done + '장을 붙였습니다' + (miss ? ' · 못 찾은 사진 ' + miss + '장' : ''), 5000)
    drawPhotos(page)
  }
}
