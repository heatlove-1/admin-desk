// 첫 화면(소개 사이트) · 첫 사용 등록 · 데모 안내 띠
import { h, $, $$, esc, openModal, toast } from './util.js'
import { APP, IS_DEMO, fullName } from './config.js'
import { state, save } from './store.js'
import { applyAvatar, setExpr, say } from './avatar.js'

const STARTED = 'admin_desk_started'
export const hasStarted = () => !!localStorage.getItem(STARTED)
const appUrl = () => location.origin + location.pathname

const FEATURES = [
  ['📄', '공문 작업실', '기안문·에듀파인 품의·계획서·결과보고·가정통신문·회의록을 AI로 쓰고, 용지에서 바로 고치고, 수정 요청과 점검까지. API가 막히면 요청문을 복사해 Gemini·Claude·ChatGPT로 이어 갑니다.'],
  ['🧰', '한글 파일 도구', '한글 파일 용량 줄이기, PDF 변환, 여러 파일 하나로 합치기. 비서에게 파일을 끌어 놓으면 할 일을 골라 줍니다.'],
  ['📅', '마감·일정·업무', '공문을 붙여 넣으면 마감·일정·업무로 자동 정리. 달력, 반복 일정, 기한 알림.'],
  ['🙋', '화면 비서 바이브·비비', '오늘 일정과 마감을 알려 주고, 파일 변환을 도와주는 비서. 켜고 끌 수 있습니다.'],
  ['🚗', '여비정산', '여비정산 · 출장문서 생성기를 한 화면에서 바로 엽니다.'],
  ['🔒', '내 PC에만 저장', '모든 자료는 지금 쓰는 브라우저에만 저장됩니다. 회원가입도 서버도 없습니다.']
]

export function showLanding(onStart) {
  document.body.classList.add('landing-on')
  const el = h(`<div id="landing">
    <header class="ld-top"><div class="ld-brand"><img src="assets/icon.svg" alt=""><b>${esc(APP.name)}</b><span>${esc(APP.sub)}</span></div>
      <span class="grow"></span><a class="ld-credit" href="${APP.instaUrl}" target="_blank" rel="noopener">${esc(APP.credit)}</a></header>
    <section class="ld-hero">
      <div class="ld-copy">
        <p class="ld-kicker">${esc(APP.tagline)}</p>
        <h1>공문 쓰기부터 한글 파일 정리까지,<br><em>${esc(APP.name)}</em> 하나로.</h1>
        <p class="ld-lead">교육청·학교의 행정직·관리직을 위한 업무 책상입니다. 설치 없이 브라우저에서 바로 씁니다.<br>먼저 예시 자료로 둘러보고, 마음에 들면 시작하세요.</p>
        <div class="ld-cta"><button class="btn primary big" data-start>바로 시작하기</button><button class="btn big" data-demo>🧪 데모로 체험하기</button></div>
        <p class="ld-note">데모는 예시 자료로 열리고, 실제 자료와 섞이지 않습니다.</p>
      </div>
      <div class="ld-art"><div class="ld-bubble">안녕하세요! 파일을 저한테<br>끌어 놓아 보세요 😊</div><img src="assets/avatar/m_wave.png" alt="비서 바이브"><img class="m" src="assets/avatar/f_ok.png" alt="비서 비비"></div>
    </section>
    <section class="ld-feats">${FEATURES.map(([i, t, d]) => '<div class="ld-feat"><span>' + i + '</span><b>' + t + '</b><p>' + d + '</p></div>').join('')}</section>
    <section class="ld-steps"><h2>이렇게 시작합니다</h2><ol>
      <li><b>데모로 둘러보기</b> 예시 자료로 모든 기능을 눌러 봅니다.</li>
      <li><b>내 이름 등록</b> 이름·부르는 말·소속을 넣으면 비서가 그렇게 불러 줍니다(이 브라우저에만 저장).</li>
      <li><b>자료 옮기기</b> 데스크앱을 쓰셨다면 <code>compact_desk_data.json</code>을 불러옵니다.</li>
      <li><b>컴퓨터 켤 때 자동으로</b> [설정]에서 바로가기를 받아 시작프로그램에 넣으면 켤 때마다 열립니다.</li></ol></section>
    <footer class="ld-foot"><span>${esc(fullName())} v${APP.version}</span><a href="${APP.instaUrl}" target="_blank" rel="noopener">✦ ${esc(APP.credit)} · ${esc(APP.insta)}</a></footer>
  </div>`)
  document.body.appendChild(el)
  $('[data-start]', el).onclick = () => {
    localStorage.setItem(STARTED, '1')
    el.remove(); document.body.classList.remove('landing-on')
    onStart()
  }
  $('[data-demo]', el).onclick = () => { location.href = appUrl() + '?demo=1#home' }
}

// 처음 시작할 때 한 번: 이름 등 등록
export async function onboarding(nav) {
  const s = state.settings
  const body = h(`<div class="form onb">
    <p class="muted small">비서가 부를 이름과 기본 정보를 넣어 주세요. <b>이 브라우저에만 저장</b>되고 AI에는 보내지 않습니다. 나중에 [설정]에서 바꿀 수 있습니다.</p>
    <div class="two"><div><label class="lbl">이름</label><input class="inp" data-n placeholder="예: 길동"></div>
      <div><label class="lbl">부르는 말</label><select class="inp" data-c>${['주무관님', '장학사님', '장학관님', '연구사님', '팀장님', '과장님', '실장님', '선생님', '교감선생님', '교장선생님', '님'].map(x => '<option>' + x + '</option>').join('')}</select></div></div>
    <div class="two"><div><label class="lbl">소속·부서 <small>(공문 담당 부서 칸에 미리 채움)</small></label><input class="inp" data-d placeholder="예: 인성체육급식과"></div>
      <div><label class="lbl">발송 범위 문구 발신 약칭</label><input class="inp" data-s placeholder="예: 시교육청"></div></div>
    <label class="lbl">화면 비서</label>
    <div class="onb-av">${[['m', '남 · 바이브'], ['f', '여 · 비비'], ['off', '끄기']].map(([k, l]) => '<label class="onb-pick"><input type="radio" name="av" value="' + k + '"' + ((k === 'off' ? !s.avatarOn : s.avatarOn && s.avatarChar === k) ? ' checked' : '') + '>' + (k === 'off' ? '<span class="off">✕</span>' : '<img src="assets/avatar/' + k + '_wave.png" alt="">') + '<b>' + l + '</b></label>').join('')}</div>
    <label class="row gap small"><input type="checkbox" data-imp> 데스크앱(Compact Desk) 자료를 옮겨 올게요</label>
    <label class="row gap small"><input type="checkbox" data-auto> 컴퓨터 켤 때 자동으로 열리게 하는 방법 보기</label>
  </div>`)
  $('[data-n]', body).value = s.userName || ''
  $('[data-c]', body).value = s.userCall || '선생님'
  $('[data-d]', body).value = s.userDept || ''
  $('[data-s]', body).value = s.gmSender || '시교육청'
  const r = await openModal({
    title: APP.name + '에 오신 것을 환영합니다', body, wide: true,
    buttons: [{ label: '나중에', value: 'skip' }, {
      label: '등록하고 시작', kind: 'primary', onClick: b => ({
        n: $('[data-n]', b).value.trim(), c: $('[data-c]', b).value, d: $('[data-d]', b).value.trim(), s: $('[data-s]', b).value.trim(),
        av: ($('[name=av]:checked', b) || {}).value || 'm', imp: $('[data-imp]', b).checked, auto: $('[data-auto]', b).checked
      })
    }]
  })
  s.onboarded = true
  if (r && r !== 'skip') {
    s.userName = r.n; s.userCall = r.c; s.userDept = r.d; if (r.s) s.gmSender = r.s
    s.profileAt = new Date().toISOString()
    if (r.av === 'off') s.avatarOn = false; else { s.avatarOn = true; s.avatarChar = r.av }
    save('profile'); applyAvatar()
    if (s.avatarOn) { setExpr('wave', 3000); say((r.n ? r.n + ' ' : '') + r.c + ', 반가워요! 저는 ' + (r.av === 'f' ? '비비' : '바이브') + '예요. 오늘부터 잘 부탁드려요.', 7) }
    if (r.imp || r.auto) nav('settings')
    if (r.auto) setTimeout(() => { const a = document.querySelector('[data-autostart]'); if (a) a.scrollIntoView({ behavior: 'smooth' }) }, 400)
  } else save('settings')
}

// 데모 띠
export function demoBanner(reseed) {
  const bar = h(`<div id="demoBar">🧪 <b>데모 체험 중</b> — 예시 자료입니다. 마음껏 눌러 보세요(실제 자료와 섞이지 않습니다).
    <span class="grow"></span><button class="btn sm" data-re>예시 자료 다시 채우기</button><a class="btn sm primary" href="${appUrl()}#home" data-real>실제로 시작하기</a></div>`)
  document.body.prepend(bar)
  document.body.classList.add('demo')
  $('[data-re]', bar).onclick = async () => { await reseed(); toast('예시 자료를 다시 채웠습니다.'); setTimeout(() => location.reload(), 400) }
  $('[data-real]', bar).onclick = () => localStorage.setItem(STARTED, '1')
  void $$
}
