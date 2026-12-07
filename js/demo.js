// 데모 체험용 예시 자료 (실제 자료와 다른 저장소에 들어갑니다)
import { state, save, resetAll } from './store.js'
import { ymd, addDays, newId, nowStamp } from './util.js'

export async function seedDemo() {
  await resetAll()
  const t = new Date()
  const d = n => ymd(addDays(t, n))
  const it = (o) => ({ id: newId('d'), body: '', time: '', end_date: '', place: '', prio: '보통', done: false, hidden: false, link_id: '', repeat: '', images: [], ts: nowStamp(), ...o })
  state.settings.userName = '체험'
  state.settings.userCall = '선생님'
  state.settings.avatarOn = !/Android|iPhone|Mobile/i.test(navigator.userAgent || '')
  state.deadlines = [
    it({ title: '2027학년도 학교운동부 운영계획 제출', date: d(2), time: '18:00', prio: '높음', body: '업무관리시스템으로 제출' }),
    it({ title: '체육꿈나무 운영비 정산보고서 취합', date: d(5), time: '17:00' }),
    it({ title: 'PAPS 측정 결과 입력 마감', date: d(0), time: '16:00', prio: '긴급' }),
    it({ title: '생존수영 운영 결과 회신', date: d(-1), time: '18:00' })
  ]
  state.schedules = [
    it({ title: '학교체육 담당자 협의회', date: d(0), time: '15:00', place: '별관 2층 회의실' }),
    it({ title: '학생선수 인권교육 연수', date: d(3), time: '14:00', place: '교육연수원 강당' }),
    it({ title: '교육감배 육상대회', date: d(8), end_date: d(9), time: '09:00', place: '종합운동장' }),
    it({ title: '주간 업무 회의', date: d(1), time: '09:30', place: '과장실', repeat: '매주' })
  ]
  state.tasks = [
    it({ title: '강사수당 지출품의', prio: '높음' }),
    it({ title: '청렴 최우수학교 선정 회의자료 정리', date: d(1) }),
    it({ title: '협의회 결과 보고서 작성', date: d(2) }),
    it({ title: '연수 만족도 설문 링크 만들기', done: true })
  ]
  state.memos = [
    it({ title: '협의회 준비물', body: '명패 12개, 회의자료 15부, 생수, 출석부', pinned: true }),
    it({ title: '전화 메모', body: '○○고 체육부장 — 정산 서류 기한 문의, 금요일까지 회신 약속' })
  ]
  state.snippets = [
    { id: newId('sn'), title: '협조 끝맺음', body: '…을 다음과 같이 안내하니, 각 학교에서는 업무에 참고하여 주시기 바랍니다.', pinned: true, used: 3, ts: nowStamp() },
    { id: newId('sn'), title: '붙임 2개', body: '붙임  1. ○○ 계획 1부.\n      2. ○○ 신청서 1부.  끝.', pinned: false, used: 1, ts: nowStamp() },
    { id: newId('sn'), title: '발송 범위', body: '“본 공문은 시교육청에서 전 초·중·고등학교까지 발송”', pinned: false, used: 0, ts: nowStamp() }
  ]
  state.contacts = [
    { id: newId('ct'), fav: true, name: '김예시', org: '○○교육청', dept: '체육건강과', rank: '장학사', mobile: '', office: '000-000-0001', email: 'example1@example.com', addr: '', memo: '데모 자료' },
    { id: newId('ct'), fav: false, name: '이샘플', org: '○○고등학교', dept: '체육부', rank: '부장교사', mobile: '', office: '000-000-0002', email: '', addr: '', memo: '데모 자료' }
  ]
  state.gmDraft = {
    kind: 'cover', docType: '학교·교육지원청 발송', bodyForm: '회의·행사 개최', recipient: '수신자 참조', scopeOn: true, levels: ['초', '중', '고'],
    title: '2027학년도 학교체육 담당자 협의회 개최 안내',
    facts: '일시: ' + d(10) + ' 15:00~17:00\n장소: 교육청 별관 2층 회의실\n대상: 학교체육 담당교사 각 1명\n내용: 2027 학교체육 주요업무 안내, 질의응답\n행정사항: 출장 처리, 주차 공간 협소'
  }
  await save('demo')
}
