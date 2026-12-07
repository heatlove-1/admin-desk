// 공문 작업실: 입력 → AI 작성(또는 요청문 복사 → 다른 AI) → 문서 용지에서 바로 고치기 → 수정 요청 → 점검 → 저장
import { h, $, $$, esc, toast, openModal, copyText, copyRich, download, safeName, pickFiles, extOf, shrinkImage, bytesToB64, fmtBytes, nowStamp, newId, confirmBox, debounce } from '../util.js'
import { state, save } from '../store.js'
import * as R from '../gongmun-rules.js'
import { generate, hasKey, textPart, dataPart, maskKeep, unmask, AI_SITES } from '../ai.js'
import { buildDocHwpx, hwpxText, docxText, xlsxText } from '../hwpx.js'
import * as helper from '../helper.js'
import { registerHook } from '../filetools.js'

const DEF = {
  kind: 'cover', docType: '내부결재', bodyForm: R.BODY_FORMS[0], planType: R.PLAN_TYPES[0],
  title: '', recipient: '', basis: '', dept: '', school: '', attachNames: '', facts: '', material: '', formatRef: '',
  scopeOn: false, levels: [], scopeMode: 'school', reach: '전', doc: '', log: '', maskTable: {}
}
let gm = null
let files = [] // 참고 파일 [{name, kind:'text'|'inline', text, mime, b64, size}]
let undo = []
let busy = null // AbortController
let lastExternal = 'write'
let root = null
let nav = () => {}
export function setGmNavigator(fn) { nav = fn }

function ensure() {
  if (!gm) gm = { ...DEF, ...(state.gmDraft || {}) }
  if (!gm.dept && state.settings.userDept) gm.dept = state.settings.userDept
  return gm
}
const persist = debounce(() => { state.gmDraft = { ...gm }; save('gm') }, 600)

registerHook('toGongmun', async fs => { ensure(); nav('gongmun'); await addFiles(fs) })

export function renderGongmun(el) {
  root = el
  ensure()
  el.innerHTML = ''
  const kindsHtml = R.KINDS.map(k => '<button class="kind" data-kind="' + k.key + '"><span>' + k.icon + '</span><b>' + k.label + '</b><small>' + k.desc + '</small></button>').join('')
  const page = h(`<div class="page gm">
  <div class="page-head"><h2>📄 공문 작업실</h2><p class="muted">왼쪽에 내용을 넣고 [AI로 작성] → 오른쪽 용지에서 바로 고치거나 [수정 요청]. API가 막히면 [요청문 복사]로 다른 AI에서 받아 와 붙여 넣으세요.</p></div>
  <div class="gm-kinds">${kindsHtml}</div>
  <div class="gm-grid">
   <section class="gm-left">
    <div class="card" data-sub></div>
    <div class="card">
      <h3>② 기본 정보</h3>
      <label class="lbl">제목 <small class="muted">비워 두면 AI가 짓습니다</small></label><input class="inp" data-f="title" placeholder="예: 2026학년도 학교체육 담당자 협의회 개최">
      <div data-recvrow><label class="lbl">수신</label><input class="inp" data-f="recipient" placeholder="내부결재 / 수신자 참조 / ○○과장"></div>
      <label class="lbl">관련 근거 <small class="muted">문서번호</small></label><input class="inp" data-f="basis" placeholder="예: 인성체육급식과-21604(2026. 10. 12.)">
      <div class="two"><div><label class="lbl" data-deptlbl>담당 부서</label><input class="inp" data-f="dept" placeholder="예: 인성체육급식과"></div>
      <div><label class="lbl">붙임 문서명</label><input class="inp" data-f="attachNames" placeholder="예: 운영 계획 1부, 신청서 1부"></div></div>
    </div>
    <div class="card">
      <div class="row between"><h3>③ 담을 내용 <small class="muted">작성자가 확인한 사실 — 가장 우선</small></h3><button class="btn sm" data-facts>항목 틀 넣기</button></div>
      <textarea class="inp" rows="8" data-f="facts" placeholder="예) 12. 9.(수) 15:00 별관 회의실, 학교체육 담당 장학사 12명 협의회, 안건: 2027 운영계획, 예산 없음"></textarea>
      <div class="hint small muted" data-hint></div>
    </div>
    <div class="card">
      <div class="row between"><h3>④ 참고 자료 <small class="muted">관련 공문·캡처·엑셀</small></h3><button class="btn sm" data-addfile>파일 넣기</button></div>
      <div class="drop small-drop" data-drop>파일·글을 끌어 놓거나, 여기를 누른 뒤 <b>Ctrl+V</b>로 캡처·글 붙여넣기<br><span class="muted small">PDF·이미지는 AI가 직접 읽고, HWPX·DOCX·XLSX·TXT는 글을 뽑아 보냅니다 (HWP는 한글 도우미)</span></div>
      <div class="flist" data-files></div>
      <details><summary>붙여넣은 글 (관련 공문 본문 등)</summary><textarea class="inp" rows="5" data-f="material" placeholder="받은 공문, 메신저 내용, 계획서 일부 등을 붙여 넣으세요"></textarea></details>
      <details><summary>형식 참고 — 지난 공문·내 양식 (구성·문체만 따름)</summary><textarea class="inp" rows="5" data-f="formatRef" placeholder="작년 공문이나 내 양식을 붙여 넣으면 그 구성을 따릅니다. 날짜·금액은 가져오지 않습니다."></textarea></details>
    </div>
    <div class="card" data-scopecard>
      <label class="row gap"><input type="checkbox" data-scopeon> <b>발송 범위 문구</b> <small class="muted">본문 끝 “본 공문은 … 발송”</small></label>
      <div data-scopebox class="row gap wrap"></div>
    </div>
   </section>
   <section class="gm-right">
    <div class="gm-bar">
      <button class="btn primary" data-write>✨ AI로 작성</button>
      <div class="split"><button class="btn" data-ext="write">📋 요청문 복사</button>${AI_SITES.map(s => '<button class="btn site" data-site="' + s.key + '" style="--c:' + s.color + '" title="요청문을 복사하고 ' + s.name + ' 열기">' + s.name + '</button>').join('')}</div>
      <span class="grow"></span><span class="muted small" data-status></span><button class="btn sm danger" data-cancel hidden>취소</button>
    </div>
    <div class="paper">
      <input class="paper-title" data-f="title" placeholder="제목">
      <div class="paper-recv" data-recvline></div>
      <textarea class="paper-body" data-doc spellcheck="false" placeholder="여기에 결과가 나옵니다. 직접 쓰거나 고쳐도 됩니다.&#10;&#10;[기본 틀 넣기]로 형식 예시를 넣고 ○○ 자리를 채워도 됩니다."></textarea>
    </div>
    <div class="gm-bar wrap">
      <button class="btn" data-tidy title="항목 들여쓰기·날짜·24시간제·요일·붙임·끝.">🧹 서식 정리</button>
      <button class="btn" data-won>₩ 금액 한글 병기</button>
      <button class="btn" data-check>✅ 점검</button>
      <button class="btn" data-skel>기본 틀 넣기</button>
      <button class="btn" data-undo>↶ 되돌리기</button>
      <span class="grow"></span>
      <button class="btn" data-copy="all">복사</button><button class="btn" data-copy="hwp" title="한글에 붙이면 줄·들여쓰기 유지">한글용 복사</button><button class="btn" data-copy="title">제목만</button><button class="btn" data-copy="body">본문만</button>
      <button class="btn" data-hwpx>⬇ HWPX</button><button class="btn" data-store>보관</button><button class="btn" data-hist>보관함</button>
    </div>
    <div class="card refine">
      <div class="row between"><h3>✏️ 수정 요청 <small class="muted">한 줄에 하나씩 — 요청한 곳만 고치고 [수정 내역]을 보여 줍니다</small></h3></div>
      <div class="chips" data-chips>${R.REFINES.map(([l, t]) => '<button class="chip" data-t="' + esc(t) + '">' + esc(l) + '</button>').join('')}</div>
      <textarea class="inp" rows="3" data-req placeholder="예) 일시를 12. 10.(목) 14:00으로 변경&#10;행정사항에 '주차 공간 협소, 대중교통 이용' 추가"></textarea>
      <div class="row gap"><button class="btn primary" data-edit>✨ AI로 고치기</button><div class="split"><button class="btn" data-ext="edit">📋 수정 요청문 복사</button>${AI_SITES.map(s => '<button class="btn site" data-site2="' + s.key + '" style="--c:' + s.color + '">' + s.name + '</button>').join('')}</div></div>
    </div>
    <div class="card paste" data-pastebox hidden>
      <h3>📥 다른 AI의 답 붙여넣기 <small class="muted" data-pastemode></small></h3>
      <p class="muted small">Gemini·Claude·ChatGPT에 요청문을 붙여 넣고(Ctrl+V) 받은 답을 통째로 복사해 여기에 붙여 넣으세요. 제목 분리·서식 정리·가린 연락처 되살리기·수정 내역까지 똑같이 처리합니다.</p>
      <textarea class="inp" rows="6" data-ans placeholder="받은 답을 여기에 붙여 넣기"></textarea>
      <div class="row gap"><button class="btn primary" data-apply>문서에 넣기</button><button class="btn ghost" data-closepaste>닫기</button></div>
    </div>
    <div class="card" data-out hidden></div>
   </section>
  </div></div>`)
  el.appendChild(page)
  bind(page)
  drawKind(page)
  drawFiles(page)
}

function bind(p) {
  // 입력 칸 ↔ gm
  $$('[data-f]', p).forEach(inp => {
    inp.value = gm[inp.dataset.f] || ''
    inp.addEventListener('input', () => {
      gm[inp.dataset.f] = inp.value
      $$('[data-f="' + inp.dataset.f + '"]', p).forEach(o => { if (o !== inp) o.value = inp.value })
      if (inp.dataset.f === 'recipient') drawRecvLine(p)
      persist()
    })
  })
  const doc = $('[data-doc]', p)
  doc.value = gm.doc || ''
  doc.addEventListener('input', () => { gm.doc = doc.value; persist() })
  doc.addEventListener('focus', () => pushUndo())
  $$('[data-kind]', p).forEach(b => b.onclick = () => { gm.kind = b.dataset.kind; persist(); drawKind(p) })
  $('[data-facts]', p).onclick = () => {
    const t = gm.kind === 'cover' ? R.factsTemplate(gm.bodyForm) : FACTS[gm.kind] || ''
    const ta = $('[data-f=facts]', p)
    ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + t
    gm.facts = ta.value; persist(); ta.focus()
  }
  $('[data-addfile]', p).onclick = async () => addFiles(await pickFiles('.pdf,.png,.jpg,.jpeg,.gif,.webp,.bmp,.hwp,.hwpx,.docx,.xlsx,.txt,.csv,.md'))
  const drop = $('[data-drop]', p)
  drop.tabIndex = 0
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over') })
  drop.addEventListener('dragleave', () => drop.classList.remove('over'))
  drop.addEventListener('drop', e => {
    e.preventDefault(); e.stopPropagation(); drop.classList.remove('over')
    const fs = Array.from(e.dataTransfer.files || [])
    if (fs.length) return addFiles(fs)
    const t = e.dataTransfer.getData('text/plain')
    if (t && t.trim()) { const ta = $('[data-f=material]', p); ta.value = (ta.value ? ta.value + '\n\n' : '') + t; gm.material = ta.value; ta.closest('details').open = true; persist(); toast('붙여넣은 글에 넣었습니다.') }
  })
  drop.addEventListener('paste', e => {
    const fs = Array.from(e.clipboardData.files || [])
    if (fs.length) { e.preventDefault(); addFiles(fs.map((f, i) => f.name === 'image.png' ? new File([f], '캡처' + (files.length + i + 1) + '.png', { type: f.type }) : f)) } else {
      const t = e.clipboardData.getData('text')
      if (t) { e.preventDefault(); const ta = $('[data-f=material]', p); ta.value = (ta.value ? ta.value + '\n\n' : '') + t; gm.material = ta.value; ta.closest('details').open = true; persist() }
    }
  })
  drop.onclick = () => drop.focus()
  $('[data-scopeon]', p).onchange = e => { gm.scopeOn = e.target.checked; persist(); drawScope(p) }
  $('[data-write]', p).onclick = () => aiWrite(p)
  $('[data-edit]', p).onclick = () => aiEdit(p)
  $('[data-cancel]', p).onclick = () => { if (busy) busy.abort() }
  $$('[data-ext]', p).forEach(b => b.onclick = () => external(p, b.dataset.ext, null))
  $$('[data-site]', p).forEach(b => b.onclick = () => external(p, 'write', b.dataset.site))
  $$('[data-site2]', p).forEach(b => b.onclick = () => external(p, 'edit', b.dataset.site2))
  $('[data-apply]', p).onclick = () => applyAnswer(p)
  $('[data-closepaste]', p).onclick = () => ($('[data-pastebox]', p).hidden = true)
  $$('[data-chips] .chip', p).forEach(c => c.onclick = () => {
    const ta = $('[data-req]', p)
    ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + c.dataset.t
    ta.focus()
  })
  $('[data-tidy]', p).onclick = () => {
    if (!getDoc(p).trim()) return toast('문서가 비어 있습니다.')
    pushUndo()
    const cover = gm.kind === 'cover' || gm.kind === 'edufine'
    const r = R.formatCleanup(getDoc(p), { end: gm.kind !== 'notice' && gm.kind !== 'minutes', scope: cover ? scopePhrase() : '' })
    setDoc(p, r.text)
    toast('서식을 정리했습니다' + (r.notes.length ? ' · ' + r.notes.join(', ') : ''))
  }
  $('[data-won]', p).onclick = () => { pushUndo(); const t = R.annotateAmounts(getDoc(p)); if (t === getDoc(p)) toast('병기할 금액이 없습니다.'); else { setDoc(p, t); toast('금액에 한글을 병기했습니다.') } }
  $('[data-check]', p).onclick = () => showCheck(p)
  $('[data-skel]', p).onclick = async () => {
    let t = ''
    if (gm.kind === 'cover') t = R.officialSkeleton(gm.docType, gm.bodyForm, gm.basis)
    else t = SKEL[gm.kind] || ''
    if (!t) return toast('이 종류는 기본 틀이 없습니다.')
    if (getDoc(p).trim() && !(await confirmBox('지금 문서를 기본 틀로 바꿀까요? (되돌리기 가능)'))) return
    pushUndo(); setDoc(p, t)
  }
  $('[data-undo]', p).onclick = () => { if (!undo.length) return toast('되돌릴 것이 없습니다.'); setDoc(p, undo.pop(), false); toast('되돌렸습니다.') }
  $$('[data-copy]', p).forEach(b => b.onclick = async () => {
    const k = b.dataset.copy
    const full = exportText()
    const t = k === 'title' ? gm.title : k === 'body' ? getDoc(p) : full
    if (!t.trim()) return toast('복사할 내용이 없습니다.')
    const ok = k === 'hwp' ? await copyRich(full) : await copyText(t)
    toast(ok ? '복사했습니다.' : '복사하지 못했습니다.')
  })
  $('[data-hwpx]', p).onclick = async () => {
    if (!getDoc(p).trim()) return toast('문서가 비어 있습니다.')
    const head = (gm.kind === 'cover' || gm.kind === 'edufine') ? [['수신', gm.recipient], ['(경유)', '']] : []
    const blob = await buildDocHwpx(gm.title || '문서', getDoc(p), head.filter(x => x[1]))
    download(blob, safeName(gm.title || R.KIND_LABEL[gm.kind]) + '.hwpx')
  }
  $('[data-store]', p).onclick = () => {
    if (!getDoc(p).trim()) return toast('문서가 비어 있습니다.')
    state.gmHistory.unshift({ id: newId('gm'), at: nowStamp(), kind: gm.kind, docType: gm.docType, bodyForm: gm.bodyForm, title: gm.title, recipient: gm.recipient, basis: gm.basis, doc: getDoc(p) })
    state.gmHistory = state.gmHistory.slice(0, 60)
    save('gm'); toast('보관함에 넣었습니다.')
  }
  $('[data-hist]', p).onclick = () => openHistory(p)
}

const FACTS = {
  edufine: '사업명(연수명): \n일시·장소: \n대상·인원: \n구입 품목 또는 지급 내역(단가x수량): \n총액: \n지급처: \n예산과목: \n붙임: 지출품의서 1부, ',
  plan: '사업명: \n일시·기간: \n장소: \n대상·인원: \n주관·협조: \n예산·재원: \n주요 내용: \n',
  report: '근거(계획): \n실시 일시·기간: \n장소: \n참여 대상·인원(계획 대비): \n주요 실적: \n예산 집행(계획/집행/잔액): \n성과·만족도(수치가 있을 때만): \n문제점·개선: \n',
  notice: '학교명: \n안내 내용: \n일시·장소: \n대상: \n준비물·비용: \n회신·동의 필요 여부(기한): \n문의: \n',
  minutes: '회의명: \n일시·장소: \n참석자: \n작성자: \n안건: \n발언·협의 메모: \n결정 사항: \n',
  refine: ''
}
const SKEL = {
  plan: '○○ 운영 계획(안)\n\n1. 근거\n  가. 관련 공문·법령: [ ]\n2. 추진 배경 및 목적\n  가. 추진 배경\n  나. 추진 목적\n3. 사업 개요\n  가. 사업명:\n  나. 일시:\n  다. 장소:\n  라. 대상:\n4. 세부 추진 계획\n  가. 사전 준비\n  나. 운영\n  다. 사후 정리\n5. 소요 예산\n6. 행정사항\n7. 기대효과\n\n붙임  1. [붙임 서식명] 1부.  끝.\n',
  report: '○○ 결과 보고서\n\n1. 추진 개요\n2. 추진 실적\n3. 예산 집행 결과\n4. 주요 성과\n5. 문제점 및 개선 방안(환류)  끝.\n',
  notice: '○○ 안내\n\n학부모님, 안녕하십니까?\n\n1. 일시:\n2. 장소:\n3. 대상:\n4. 준비물:\n\n2026.  .  .\n\n○○학교장\n',
  minutes: '○○ 회의록\n\n1. 회의 개요\n  가. 일시:\n  나. 장소:\n  다. 참석자:\n2. 안건\n3. 협의 내용\n4. 협의 결과\n5. 향후 조치 계획\n담당 | 조치 내용 | 기한\n',
  edufine: '1. 관련: ○○과-○○○○(20○○. ○. ○.)\n2. ○○을 다음과 같이 지급하고자 합니다.\n  가. 일시:\n  나. 장소:\n  다. 금액: 금○○○,000원(금○○만원)\n    - 내역: ○○,000원x○명=○○○,000원\n  라. 예산과목:\n\n붙임  1. 지출품의서 1부.\n      2. ○○ 내역 1부.  끝.\n'
}

function getDoc(p) { return $('[data-doc]', p || root).value }
function setDoc(p, t, push = true) {
  const ta = $('[data-doc]', p || root)
  if (push && ta.value !== t) pushUndo()
  ta.value = t; gm.doc = t; persist()
}
function pushUndo() {
  const cur = gm.doc || ''
  if (undo[undo.length - 1] !== cur) { undo.push(cur); if (undo.length > 40) undo.shift() }
}
function scopePhrase() {
  if (!gm.scopeOn) return ''
  return R.buildScope(gm.levels, state.settings.gmSender, gm.scopeMode, gm.reach)
}
function exportText() {
  const body = (gm.doc || '').replace(/\n+$/, '')
  const head = []
  if (gm.title) head.push(gm.title, '')
  if ((gm.kind === 'cover' || gm.kind === 'edufine') && gm.recipient) head.push('수신  ' + gm.recipient, '')
  return head.join('\n') + (head.length ? '\n' : '') + body + '\n'
}

function drawKind(p) {
  $$('[data-kind]', p).forEach(b => b.classList.toggle('on', b.dataset.kind === gm.kind))
  const sub = $('[data-sub]', p)
  const k = gm.kind
  let html = '<h3>① ' + esc(R.KIND_LABEL[k]) + '</h3>'
  if (k === 'cover') {
    html += '<label class="lbl">결재·발송 구분</label><select class="inp" data-s="docType">' + R.DOC_TYPES.map(t => '<option>' + t + '</option>').join('') + '</select>' +
      '<label class="lbl">본문 형태</label><select class="inp" data-s="bodyForm">' + R.BODY_FORMS.map(t => '<option>' + t + '</option>').join('') + '</select>'
  } else if (k === 'plan' || k === 'report') {
    const list = k === 'plan' ? R.PLAN_TYPES : R.REPORT_TYPES
    if (!list.includes(gm.planType)) gm.planType = list[0]
    html += '<label class="lbl">사업 유형</label><select class="inp" data-s="planType">' + list.map(t => '<option>' + t + '</option>').join('') + '</select>'
  } else if (k === 'refine') {
    html += '<p class="muted small">오른쪽 용지에 기존 문서를 붙여 넣고 아래 [수정 요청]에 원하는 것을 적으세요. 요청이 없으면 맞춤법·공문체·서식만 다듬습니다.</p>'
  }
  html += '<div class="hint small muted" data-subhint></div>'
  sub.innerHTML = html
  $$('[data-s]', sub).forEach(s => {
    s.value = gm[s.dataset.s]
    s.onchange = () => {
      gm[s.dataset.s] = s.value
      if (s.dataset.s === 'docType') { gm.recipient = R.DOC_TYPE_INFO[s.value].recv; $$('[data-f=recipient]', p).forEach(i => (i.value = gm.recipient)); gm.scopeOn = s.value === '학교·교육지원청 발송' }
      persist(); drawKind(p)
    }
  })
  const hint = $('[data-subhint]', sub)
  if (k === 'cover') hint.textContent = '▸ ' + R.DOC_TYPE_INFO[gm.docType].hint + '\n▸ ' + R.BODY_FORM_INFO[gm.bodyForm].hint
  else if (k === 'plan' || k === 'report') hint.textContent = '▸ ' + (R.TYPE_HINTS[gm.planType] || '')
  else if (k === 'edufine') hint.textContent = '▸ 캡처·엑셀의 품목표를 넣으면 “단가x수량=합계” 산출식으로 바꿉니다. 예산과목은 내역 다음 줄.'
  else if (k === 'notice') hint.textContent = '▸ 학부모가 읽기 쉬운 말로, 회신이 필요하면 자르는 선 아래 회신서를 붙입니다.'
  else if (k === 'minutes') hint.textContent = '▸ 발언 메모를 안건별 요지·결정 사항·향후 조치 표로 정리합니다.'
  const cover = k === 'cover' || k === 'edufine'
  $('[data-recvrow]', p).hidden = !cover
  $('[data-scopecard]', p).hidden = k !== 'cover'
  $('[data-deptlbl]', p).textContent = k === 'notice' ? '학교명' : '담당 부서'
  $('[data-write]', p).textContent = k === 'refine' ? '✨ AI로 다듬기' : '✨ AI로 작성'
  $('[data-hint]', p).textContent = k === 'cover' ? '자주 쓰는 항목: ' + R.BODY_FORM_INFO[gm.bodyForm].facts.join(' · ') : ''
  if (cover && !gm.recipient && k === 'cover') { gm.recipient = R.DOC_TYPE_INFO[gm.docType].recv; $$('[data-f=recipient]', p).forEach(i => (i.value = gm.recipient)) }
  $('[data-scopeon]', p).checked = !!gm.scopeOn
  drawScope(p); drawRecvLine(p)
}
function drawRecvLine(p) {
  const cover = gm.kind === 'cover' || gm.kind === 'edufine'
  $('[data-recvline]', p).textContent = cover && gm.recipient ? '수신  ' + gm.recipient : ''
}
function drawScope(p) {
  const box = $('[data-scopebox]', p)
  box.hidden = !gm.scopeOn
  if (!gm.scopeOn) return
  box.innerHTML = R.SCHOOL_LEVELS.map(l => '<label class="small"><input type="checkbox" data-lv="' + l + '"' + (gm.levels.includes(l) ? ' checked' : '') + '> ' + l + '</label>').join('') +
    '<select class="inp sm" data-reach><option value="전">전 학교까지</option><option value="해당">해당 학교까지</option><option value="office">교육(지원)청까지</option></select>' +
    '<input class="inp sm" data-sender placeholder="발신 약칭" style="width:110px"><div class="small muted w100" data-scopeprev></div>'
  const prev = () => { $('[data-scopeprev]', box).textContent = scopePhrase() || '학교급을 고르세요' }
  $$('[data-lv]', box).forEach(c => c.onchange = () => { gm.levels = $$('[data-lv]', box).filter(x => x.checked).map(x => x.dataset.lv); persist(); prev() })
  const rs = $('[data-reach]', box)
  rs.value = gm.scopeMode === 'office' ? 'office' : gm.reach
  rs.onchange = () => { if (rs.value === 'office') gm.scopeMode = 'office'; else { gm.scopeMode = 'school'; gm.reach = rs.value } persist(); prev() }
  const sd = $('[data-sender]', box)
  sd.value = state.settings.gmSender || '시교육청'
  sd.oninput = () => { state.settings.gmSender = sd.value; save('settings'); prev() }
  prev()
}

// ---------------- 참고 파일 ----------------
export async function addFiles(fs) {
  if (!fs || !fs.length) return
  const p = root
  for (const f of fs) {
    const e = extOf(f.name)
    try {
      if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'].includes(e) || (f.type || '').startsWith('image/')) {
        const r = await shrinkImage(f, 2000, 0.85, false)
        files.push({ name: f.name, kind: 'inline', mime: 'image/jpeg', b64: bytesToB64(new Uint8Array(await r.blob.arrayBuffer())), size: r.blob.size })
      } else if (e === 'pdf') {
        if (f.size > 18 * 1024 * 1024) { toast(f.name + ': PDF가 너무 큽니다(18MB 이하).'); continue }
        files.push({ name: f.name, kind: 'inline', mime: 'application/pdf', b64: bytesToB64(new Uint8Array(await f.arrayBuffer())), size: f.size })
      } else if (e === 'hwpx') {
        files.push({ name: f.name, kind: 'text', text: await hwpxText(await f.arrayBuffer()), size: f.size })
      } else if (e === 'docx') {
        files.push({ name: f.name, kind: 'text', text: await docxText(await f.arrayBuffer()), size: f.size })
      } else if (e === 'xlsx') {
        files.push({ name: f.name, kind: 'text', text: await xlsxText(await f.arrayBuffer()), size: f.size })
      } else if (['txt', 'csv', 'md', 'tsv', 'json'].includes(e)) {
        files.push({ name: f.name, kind: 'text', text: (await f.text()).slice(0, 60000), size: f.size })
      } else if (e === 'hwp') {
        if (await helper.ping()) files.push({ name: f.name, kind: 'text', text: await helper.text(f), size: f.size })
        else { toast('HWP는 한글 도우미를 켜거나, 한글에서 HWPX로 저장해 넣어 주세요.', 5000); continue }
      } else { toast(f.name + ': 읽을 수 없는 형식입니다.'); continue }
    } catch (err) { console.error(err); toast(f.name + ': 읽지 못했습니다 — ' + err.message, 5000) }
  }
  if (p && p.isConnected) drawFiles(p)
  toast('참고 자료 ' + files.length + '개')
}
function drawFiles(p) {
  const box = $('[data-files]', p)
  box.innerHTML = ''
  files.forEach((f, i) => {
    const row = h('<div class="frow"><span class="ftag">' + (f.kind === 'inline' ? (f.mime === 'application/pdf' ? 'PDF' : '그림') : '글') + '</span><span class="fname"></span><span class="fsize">' + (f.kind === 'text' ? (f.text.length.toLocaleString() + '자') : fmtBytes(f.size)) + '</span>' +
      (f.kind === 'text' ? '<button class="icon-btn" data-v title="내용 보기">👁</button>' : '') + '<button class="icon-btn" data-rm title="빼기">✕</button></div>')
    $('.fname', row).textContent = f.name
    $('[data-rm]', row).onclick = () => { files.splice(i, 1); drawFiles(p) }
    const v = $('[data-v]', row)
    if (v) v.onclick = () => openModal({ title: f.name, wide: true, body: '<pre class="pre scroll">' + esc(f.text.slice(0, 20000)) + '</pre>' })
    box.appendChild(row)
  })
}

// ---------------- AI 작성 / 다듬기 ----------------
function setBusy(p, label) {
  const st = $('[data-status]', p), cancel = $('[data-cancel]', p)
  $$('[data-write],[data-edit]', p).forEach(b => (b.disabled = !!label))
  st.textContent = label || ''
  cancel.hidden = !label
  p.classList.toggle('busy', !!label)
}
function dataFor() {
  const textFiles = files.filter(f => f.kind === 'text')
  const material = [gm.material, ...textFiles.map(f => '〈' + f.name + '〉\n' + f.text.slice(0, 30000))].filter(x => (x || '').trim()).join('\n\n')
  return { ...gm, dept: gm.kind === 'notice' ? '' : gm.dept, school: gm.kind === 'notice' ? gm.dept : '', material }
}
async function aiWrite(p) {
  if (gm.kind === 'refine') {
    if (!$('[data-req]', p).value.trim()) $('[data-req]', p).value = '맞춤법, 띄어쓰기, 공문체를 바로잡고 표기 규칙에 맞게 정리하세요. 의미·사실·숫자는 바꾸지 마세요.'
    return aiEdit(p)
  }
  const d = dataFor()
  if (!d.facts.trim() && !d.material.trim() && !files.length) return toast('③ 담을 내용이나 ④ 참고 자료를 넣어 주세요.')
  if (!hasKey()) return askExternal(p, 'write', 'Gemini API 키가 없어 요청문 방식으로 진행합니다.')
  gm.maskTable = {}
  const mk = s => maskKeep(s, gm.maskTable)
  const parts = [textPart(R.buildTask(d) + '\n\n' + R.buildUserMessage(d, mk))]
  for (const f of files.filter(f => f.kind === 'inline')) parts.push(textPart('〈첨부: ' + f.name + '〉'), dataPart(f.mime, f.b64))
  busy = new AbortController()
  setBusy(p, 'AI 작성 중…')
  try {
    const r = await generate({ system: R.SYSTEM_WRITE, contents: [{ role: 'user', parts }], signal: busy.signal, onNote: m => setBusy(p, m) })
    takeWritten(p, unmask(r.text, gm.maskTable), r.finish === 'MAX_TOKENS' ? '응답이 길이 제한으로 끊겼습니다. 끝부분을 확인하세요.' : '')
    toast('작성했습니다 (' + r.model + ')')
  } catch (e) {
    if (e.kind === 'cancel') toast('취소했습니다.')
    else askExternal(p, 'write', e.message)
  } finally { busy = null; setBusy(p, '') }
}
function takeWritten(p, text, warn = '') {
  const { title, recv, body } = R.splitHeader(text)
  if (title && !gm.title.trim()) { gm.title = title; $$('[data-f=title]', p).forEach(i => (i.value = title)) }
  if (recv && (gm.kind === 'cover' || gm.kind === 'edufine') && !gm.recipient.trim()) { gm.recipient = recv; $$('[data-f=recipient]', p).forEach(i => (i.value = recv)); drawRecvLine(p) }
  const cover = gm.kind === 'cover' || gm.kind === 'edufine'
  const end = !['notice', 'minutes'].includes(gm.kind)
  const r = R.formatCleanup(body, { end, scope: cover ? scopePhrase() : '' })
  setDoc(p, r.text)
  showCheck(p, warn ? [['주의', warn]] : [])
}
async function aiEdit(p) {
  const doc = getDoc(p)
  if (!doc.trim()) return toast('고칠 문서가 없습니다. 용지에 문서를 넣어 주세요.')
  const req = $('[data-req]', p).value.trim()
  if (!req) return toast('수정 요청을 적어 주세요.')
  if (!hasKey()) return askExternal(p, 'edit', 'Gemini API 키가 없어 요청문 방식으로 진행합니다.')
  gm.maskTable = gm.maskTable || {}
  busy = new AbortController()
  setBusy(p, 'AI가 고치는 중…')
  try {
    const user = R.editRequestText(maskKeep(R.applyScope(doc, ''), gm.maskTable), maskKeep(req, gm.maskTable))
    const r = await generate({ system: R.EDIT_SYSTEM, contents: [{ role: 'user', parts: [textPart(user)] }], signal: busy.signal, onNote: m => setBusy(p, m), temperature: 0.2 })
    if (r.finish === 'MAX_TOKENS') { toast('응답이 끊겨 적용하지 않았습니다. 요청을 나눠 보세요.', 5000); return }
    takeEdited(p, doc, unmask(r.text, gm.maskTable))
  } catch (e) {
    if (e.kind === 'cancel') toast('취소했습니다.')
    else askExternal(p, 'edit', e.message)
  } finally { busy = null; setBusy(p, '') }
}
function takeEdited(p, before, text) {
  const { doc, log } = R.splitEditResult(text)
  const cover = gm.kind === 'cover' || gm.kind === 'edufine'
  let out = doc
  const hd = R.splitHeader(out)
  if (hd.title && hd.body.trim()) { out = hd.body; if (hd.title !== gm.title) { gm.title = hd.title; $$('[data-f=title]', p).forEach(i => (i.value = hd.title)) } }
  if (cover) out = R.applyScope(out, scopePhrase())
  setDoc(p, out.replace(/\n*$/, '\n'))
  const df = R.diffLines(before, out)
  const box = $('[data-out]', p)
  box.hidden = false
  box.innerHTML = '<h3>수정 내역</h3>' + (log ? '<pre class="pre">' + esc(log) + '</pre>' : '<p class="muted small">AI가 수정 내역을 적지 않았습니다.</p>') +
    '<details' + (df.rem + df.add ? ' open' : '') + '><summary>실제로 바뀐 줄 — 빠짐 ' + df.rem + ' · 새로 ' + df.add + '</summary><pre class="pre diff">' + esc(df.text || '바뀐 줄이 없습니다.') + '</pre></details>'
  $('[data-req]', p).value = ''
  toast(df.rem + df.add ? '고쳤습니다. 아래 수정 내역을 확인하세요.' : '바뀐 줄이 없습니다.')
}

// ---------------- 요청문 복사 → 다른 AI ----------------
function externalPrompt(mode) {
  gm.maskTable = gm.maskTable || {}
  const mk = s => maskKeep(s, gm.maskTable)
  if (mode === 'edit') {
    const doc = getDoc()
    const req = $('[data-req]', root).value.trim() || '맞춤법, 띄어쓰기, 공문체를 바로잡고 표기 규칙에 맞게 정리하세요. 의미·사실·숫자는 바꾸지 마세요.'
    return R.EDIT_SYSTEM + '\n\n' + R.editRequestText(mk(R.applyScope(doc, '')), mk(req))
  }
  const d = dataFor()
  const masked = { ...d, facts: mk(d.facts), material: mk(d.material), formatRef: mk(d.formatRef), basis: mk(d.basis), recipient: mk(d.recipient) }
  return R.buildExternalPrompt(masked, files.filter(f => f.kind === 'inline').map(f => f.name))
}
async function external(p, mode, siteKey) {
  if (mode === 'edit' && !getDoc(p).trim()) return toast('고칠 문서가 없습니다.')
  if (mode === 'write' && gm.kind === 'refine') mode = 'edit'
  const text = externalPrompt(mode)
  const ok = await copyText(text)
  lastExternal = mode
  const box = $('[data-pastebox]', p)
  box.hidden = false
  $('[data-pastemode]', p).textContent = mode === 'edit' ? '(수정 요청의 답)' : '(작성 요청의 답)'
  if (siteKey) {
    const s = AI_SITES.find(x => x.key === siteKey)
    window.open(s.url, '_blank', 'noopener')
    toast(ok ? '요청문을 복사했습니다. ' + s.name + ' 입력창에 Ctrl+V 하세요.' + (files.some(f => f.kind === 'inline') ? ' PDF·그림은 그 창에 직접 첨부하세요.' : '') : '복사하지 못했습니다.', 6000)
  } else toast(ok ? '요청문을 복사했습니다. AI 사이트에 붙여 넣으세요.' : '복사하지 못했습니다.', 4000)
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
}
function askExternal(p, mode, why) {
  const body = h('<div><p class="pre"></p><p>대신 <b>요청문을 복사</b>해 다른 AI에서 받아 올까요? 받은 답은 아래 [다른 AI의 답 붙여넣기]에 넣으면 됩니다.</p><div class="row gap wrap">' +
    AI_SITES.map(s => '<button class="btn site" style="--c:' + s.color + '" data-k="' + s.key + '">' + s.name + ' 열기</button>').join('') + '<button class="btn" data-k="">복사만</button></div></div>')
  $('p', body).textContent = why
  openModal({
    title: 'AI 호출이 되지 않았습니다', body, buttons: [{ label: '닫기', value: null }],
    onOpen: (b, close) => $$('[data-k]', b).forEach(x => x.onclick = () => { close(null); external(p, mode, x.dataset.k || null) })
  })
}
function applyAnswer(p) {
  const ta = $('[data-ans]', p)
  const t = ta.value.trim()
  if (!t) return toast('받은 답을 붙여 넣어 주세요.')
  const txt = unmask(t.replace(/^```[a-z]*\n?|```$/gm, ''), gm.maskTable)
  if (lastExternal === 'edit') takeEdited(p, getDoc(p), txt)
  else takeWritten(p, txt)
  ta.value = ''
  $('[data-pastebox]', p).hidden = true
  toast('문서에 넣었습니다.')
}

// ---------------- 점검 · 보관함 ----------------
function showCheck(p, extra = []) {
  const list = extra.concat(R.checkDoc(getDoc(p), { kind: gm.kind, docType: gm.docType, title: gm.title, basis: gm.basis }))
  const box = $('[data-out]', p)
  box.hidden = false
  box.innerHTML = '<h3>자동 점검</h3><ul class="checks">' + list.map(([g, m]) => '<li class="g-' + esc(g) + '"><b>' + esc(g) + '</b> ' + esc(m) + '</li>').join('') + '</ul>'
}
function openHistory(p) {
  const body = h('<div class="hist"></div>')
  const draw = () => {
    body.innerHTML = state.gmHistory.length ? '' : '<p class="muted">보관한 문서가 없습니다. [보관]을 누르면 여기에 쌓입니다.</p>'
    state.gmHistory.forEach((x, i) => {
      const row = h('<div class="hrow"><div><b></b><small></small></div><button class="btn sm" data-o>열기</button><button class="icon-btn" data-d>✕</button></div>')
      $('b', row).textContent = x.title || '(제목 없음)'
      $('small', row).textContent = x.at + ' · ' + (R.KIND_LABEL[x.kind] || '') + (x.docType && x.kind === 'cover' ? ' · ' + x.docType : '')
      $('[data-o]', row).onclick = () => {
        Object.assign(gm, { kind: x.kind, docType: x.docType || gm.docType, bodyForm: x.bodyForm || gm.bodyForm, title: x.title, recipient: x.recipient || '', basis: x.basis || '' })
        pushUndo(); gm.doc = x.doc; persist(); renderGongmun(root); toast('불러왔습니다.')
        document.querySelector('.modal-back [data-x]').click()
      }
      $('[data-d]', row).onclick = () => { state.gmHistory.splice(i, 1); save('gm'); draw() }
      body.appendChild(row)
    })
  }
  draw()
  openModal({ title: '공문 보관함', body, wide: true })
}
