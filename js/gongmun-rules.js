// 공문 작성 규칙·지시문·서식 정리·자동 점검 (공문 작성 도우미 v4.5 규칙과 데스크앱 공문 탭 예시를 옮겨 정리)
import { MASK_NOTE } from './ai.js'

// ---------------- 표기 규칙 ----------------
export const NOTATION_RULES = `[표기 규칙(행정업무운영편람)]
- 항목 부호는 1. → 가. → 1) → 가) → (1) → (가) → ① → ㉮ 순서로 쓰고, 아래 단계는 윗단계 글자 위치에서 두 칸씩 들여 쓴다. 같은 단계의 항목이 하나뿐이면 부호를 붙이지 않는다. 한 항목 안의 단순 나열은 '-', 덧붙이는 설명은 '※'로 쓴다.
- 날짜는 '2026. 10. 23.(금)', 시간은 24시간제 '17:00', 시간 범위는 '10:00~14:00'으로 쓴다. 요일은 실제 달력과 맞아야 한다.
- 금액은 '금1,234,000원(금일백이십삼만사천원)'처럼 쓴다. 표나 산식 안의 금액은 숫자만 써도 된다. 산출 내역은 '20,000원x90명=1,800,000원'처럼 쓴다.
- 붙임이 있으면 '붙임  1. 문서명 1부.' 형식으로 쓰고(하나뿐이면 번호 없이 '붙임  문서명 1부.'), 붙임 마지막 줄 끝에 두 칸을 띄우고 '끝.'을 쓴다. 붙임이 없으면 본문 마지막 줄 끝에 '  끝.'을 쓴다.
- 표가 필요하면 각 행을 세로줄(|)로 구분해 쓴다.
- 마크다운 기호(별표, 샵, 코드블록)는 쓰지 않는다.
- '본 공문은 ○○에서 …까지 발송' 같은 발송 범위 문구는 프로그램이 자동으로 덧붙이므로 쓰지 않는다.
- ${MASK_NOTE}`

const BASE_RULE = `사용자가 제공한 사실만 쓴다. 없는 문서번호·날짜·예산·인원·법령·연락처는 만들지 말고 [확인 필요: 무엇]으로 표시한다.
한국어 공문서 문체로 간결하고 공식적으로 쓰고, 마크다운 기호는 쓰지 않는다. 숫자와 예산은 임의로 바꾸지 않는다.
'해당 없음'으로 적힌 항목(일시·장소·대상 등)은 문서에 쓰지 않는다.
${MASK_NOTE}`

const SOURCE_RULES = `[자료 사용 규칙]
- '담을 내용'은 작성자가 직접 적은 사실이므로 가장 우선한다. 참고 자료와 다르면 '담을 내용'을 따른다.
- 참고 자료(첨부 파일·붙여넣은 글·캡처)끼리 내용이 다르면 임의로 고르지 말고 [확인 필요: 무엇]으로 표시한다.
- '형식 참고' 글은 구성과 문체만 본다. 그 안의 날짜·기한·금액·대상·이름·문서번호는 지난 문서의 것이므로 쓰지 않는다.
- 자료에 없는 문서번호·날짜·금액·인원·연락처는 만들지 않는다.`

export const SYSTEM_WRITE = '너는 대한민국 시·도교육청과 학교의 공문(기안문), 내부결재, 에듀파인 품의, 계획서·보고서, 가정통신문, 회의록 작성 전문가다. ' +
  '입력된 사실만으로 실제 행정문서처럼 명확하고 간결하게 작성한다. 입력·자료에 없는 문서번호·날짜·금액·인원·법령·연락처는 만들지 않고 [확인 필요: 무엇]으로 표시한다.\n' + NOTATION_RULES

// ---------------- 문서 종류 ----------------
export const KINDS = [
  { key: 'cover', icon: '📄', label: '공문(기안문)', desc: '내부결재·학교 발송·협조·외부 기관·상급기관 제출' },
  { key: 'edufine', icon: '💳', label: '에듀파인 품의', desc: '지출품의·수당 지급·예산 교부 표지공문' },
  { key: 'plan', icon: '🗂', label: '계획(안)', desc: '운영 계획·행사·연수·공모사업 계획서' },
  { key: 'report', icon: '📊', label: '결과 보고서', desc: '계획 대비 실적·예산 집행·성과와 환류' },
  { key: 'notice', icon: '🏠', label: '가정통신문', desc: '학부모 안내·동의서·회신 요청' },
  { key: 'minutes', icon: '🗒', label: '회의록', desc: '협의회·위원회 회의 결과 정리' },
  { key: 'refine', icon: '✏️', label: '기존 문서 다듬기', desc: '맞춤법·공문체·서식 정리, 수정 내역 표시' }
]
export const KIND_LABEL = Object.fromEntries(KINDS.map(k => [k.key, k.label]))

export const DOC_TYPES = ['내부결재', '학교·교육지원청 발송', '타 부서 협조(대내)', '외부 기관 발송', '상급기관 제출·보고']
export const BODY_FORMS = ['자동(내용에 맞게)', '붙임과 같이(간단)', '안내·알림', '신청·제출 요청', '협조 요청',
  '회의·행사 개최', '예산 교부·지급', '자료 제출·회신', '의뢰·질의']

export const DOC_TYPE_INFO = {
  '내부결재': {
    recv: '내부결재', hint: '결재받아 시행하는 문서 · 끝맺음 ‘…하고자 합니다.’ · 발송 범위 문구 없음',
    guide: "결재권자의 승인을 받아 시행하려는 내부 문서다(수신: 내부결재). 2번 항목은 '…을 다음과 같이 …하고자 합니다.' 또는 '…을 붙임과 같이 수립하여 시행하고자 합니다.'로 끝낸다. 결재를 받아 곧바로 내보내는 일(요구자료 제출, 결과 보고)은 '…을 다음과 같이 제출합니다.'처럼 '…합니다.'로 끝낸다. 받는 쪽에 부탁하는 표현('…하여 주시기 바랍니다')은 쓰지 않는다."
  },
  '학교·교육지원청 발송': {
    recv: '수신자 참조', hint: '교육청 → 학교·교육지원청 · 끝맺음 ‘…하니, …하여 주시기 바랍니다.’ · 발송 범위 문구 사용',
    guide: "교육청이 학교와 교육지원청에 보내는 시행문이다(수신: 수신자 참조). 2번 항목은 '(목적) 「사업·행사명」을 다음과 같이 안내(개최·교부·요청)하니, ○○에서는 …하여 주시기 바랍니다.'로 끝낸다. 누가 무엇을 해야 하는지 드러나게 쓴다. 예: '희망하는 학교에서는 기한 내에 신청하여', '해당 학교에서는 사업 목적에 맞게 집행하여', '업무 담당자가 참석할 수 있도록 협조하여'. 학교와 교육지원청이 할 일이 다르면 '제출기한 및 절차'나 '행정사항'에서 나누어 쓴다."
  },
  '타 부서 협조(대내)': {
    recv: '○○과장', hint: '같은 기관의 다른 부서 · 수신 ‘○○과장’ · 끝맺음 ‘…요청드리니 협조하여 주시기 바랍니다.’',
    guide: "같은 기관의 다른 부서에 보내는 협조문이다(수신: ○○과장). 2번 항목은 '…와 관련하여, …을 요청드리니 협조하여 주시기 바랍니다.'로 끝내고, 아래에 '가. 요청사항', '나. 제출기한'처럼 꼭 필요한 것만 쓴다."
  },
  '외부 기관 발송': {
    recv: '기관명', hint: '협회·업체·다른 기관 · 첫 항목 ‘귀 기관의 무궁한 발전을 기원합니다.’',
    guide: "교육청·학교 밖의 기관이나 단체에 보내는 문서다. 1번 항목은 '귀 기관의 무궁한 발전을 기원합니다.'로 쓴다. 관련 문서가 있으면 2번에 '관련: …'을 쓰고, 그다음 항목에 용건을 '우리 교육청(본교)에서 추진하는 …을 의뢰(요청)하니 …하여 주시기 바랍니다.'처럼 한두 문장으로 쓴다."
  },
  '상급기관 제출·보고': {
    recv: '○○교육지원청교육장', hint: '학교 → 교육지원청·교육청 · 끝맺음 ‘…을 붙임과 같이 제출합니다.’',
    guide: "학교나 교육지원청이 상급기관의 요청에 따라 자료를 내는 문서다. 2번 항목은 '위 호와 관련하여 …을 붙임과 같이 제출합니다(보고합니다).'로 끝낸다. 세부 항목은 꼭 필요할 때만 쓴다."
  }
}

export const BODY_FORM_INFO = {
  '자동(내용에 맞게)': {
    hint: '내용을 보고 알맞은 형태로 씁니다.',
    guide: '내용에 가장 잘 맞는 형태로 쓴다. 붙임 문서를 올리거나 내기만 하는 문서는 두 문장으로 끝내고, 일시·장소·대상·기한처럼 알릴 것이 있으면 2번 아래에 가. 나. 다.로 쓴다.',
    facts: ['무엇을 하는 공문인지', '일시·기간·기한', '장소', '대상', '주요 내용', '행정사항(유의점)', '붙임 문서명']
  },
  '붙임과 같이(간단)': {
    hint: '두 문장 + 붙임. 세부 항목 없음 (계획 수립, 결과 보고, 서류 제출)',
    guide: '본문은 두 항목으로 끝낸다. 2번 항목 한 문장에 무엇을 붙임과 같이 하는지만 쓰고 세부 항목(가. 나.)은 만들지 않는다. 내용은 붙임 문서가 말한다.',
    facts: ['무엇을(계획(안)·결과·신청서 등)', '붙임 문서명']
  },
  '안내·알림': {
    hint: '가. 개요  나. 대상  다. 기간·방법  라. 문의',
    guide: "2번 항목 첫 문장에 목적과 「사업·행사명」을 쓰고, 아래에 가. 나. 다.로 '항목명: 내용'을 쓴다. 자주 쓰는 항목: 사업(행사)명 또는 개요, 대상, 기간·일시, 장소, 참여(신청) 방법, 문의. 입력에 있는 것만 쓰고 순서는 읽는 사람이 궁금한 순서로 한다.",
    facts: ['안내할 사업·행사명', '목적(한 줄)', '대상', '기간·일시', '장소', '참여·신청 방법', '문의처', '붙임 문서명']
  },
  '신청·제출 요청': {
    hint: '가. 개요  나. 제출기한 및 절차  다. 행정사항',
    guide: "받는 쪽이 서류나 자료를 내야 하는 문서다. '제출기한 및 절차'를 반드시 두고 단계마다 '학교 → 교육지원청: 날짜까지 방법', '교육지원청 → 본청: 날짜까지 방법'처럼 쓴다. 제출 서류(서식)와 행정사항(유의점)을 따로 항목으로 둔다. 제목 앞에는 말머리를 붙인다: 희망하는 곳만 내면 (희망제출) 또는 (희망신청), 대상 모두가 내야 하면 (의무제출), 기한이 급하면 (긴급의무제출).",
    facts: ['제출할 것(서류·자료)', '제출 대상', '제출 기한과 절차(학교→교육지원청→본청)', '제출 방법(공문·교데통 등)', '행정사항(유의점)', '붙임 문서명']
  },
  '협조 요청': {
    hint: '가. 행사·사업 개요  나. 협조 요청 사항',
    guide: "'가. (행사·사업) 개요'에 일시·장소·대상을 1) 2) 3)으로 쓰고, '나. 협조 요청 사항'에 누가 언제까지 무엇을 해 주어야 하는지 1) 2) 3)으로 쓴다. 사전 모임이 있으면 그 사이에 항목을 하나 더 둔다.",
    facts: ['협조를 구하는 일', '관련 행사·사업 개요(일시·장소·대상)', '협조 요청 사항(누가·언제까지·무엇을)', '유의점', '붙임 문서명']
  },
  '회의·행사 개최': {
    hint: '가. 일시  나. 장소  다. 대상  라. 내용  마. 행정사항',
    guide: "2번 아래에 '가. 일시', '나. 장소', '다. 대상', '라. 내용', '마. 행정사항' 순으로 쓴다. 대상·내용·행정사항이 여러 개면 항목명만 쓰고 줄을 바꿔 '-'로 나열한다.",
    facts: ['회의·행사명', '일시', '장소', '대상(참석자)', '내용(안건)', '행정사항']
  },
  '예산 교부·지급': {
    hint: '가. 사업명  나. 대상  다. 금액  라. 용도·내역  마. 행정사항',
    guide: "'가. 사업명', '나. 교부(지급)대상', '다. 교부(지급)금액', '라. 주요 사용 용도(지급내역)', '마. 행정사항' 순으로 쓴다. 총액은 '금0,000,000원(금○○원)'으로 쓰고, 산식이 있으면 '단가x인원=합계'로 밝힌다. 입력에 없는 금액은 계산해서 만들지 않는다.",
    facts: ['사업명', '교부·지급 대상', '금액(교당·총액)', '사용 용도 또는 산출 내역', '행정사항', '붙임 문서명']
  },
  '자료 제출·회신': {
    hint: '가. 요구자료  나. 답변내용  다. 제출방법',
    guide: "요구받은 자료를 내는 문서다. '1. 관련'에 요구한 곳과 요구 문서를 쓰고, 2번 아래에 '가. 요구자료', '나. 답변내용', '다. 제출방법'을 쓴다. 답변이 길면 '[붙임 2] 참조'처럼 붙임으로 넘긴다.",
    facts: ['요구한 곳과 요구 문서', '요구(제출) 자료', '답변 내용', '제출 방법', '붙임 문서명']
  },
  '의뢰·질의': {
    hint: '용건 한두 문장 + 붙임',
    guide: '용건을 한두 문장으로 쓰고 세부 내용은 붙임 문서로 넘긴다. 회신이 필요하면 기한을 문장 안에 넣는다.',
    facts: ['의뢰·질의할 내용', '회신 기한', '붙임 문서명']
  }
}

const EX = {
  IN_ATTACH: `1. 관련: ○○과-○○○○(20○○. ○. ○.)
2. 20○○년 ○○ 사업 운영 계획(안)을 붙임과 같이 수립하여 시행하고자 합니다.

붙임  1. ○○ 사업 운영 계획(안) 1부.
      2. ○○ 사업 신청서 1부.  끝.`,
  IN_MEETING: `1. 관련: ○○과-○○○○(20○○. ○. ○.)
2. 20○○학년도 ○○ 관련 협의회를 다음과 같이 실시하고자 합니다.
  가. 일시: 20○○. ○. ○.(○) 10:00~13:00
  나. 장소: ○○교육청 별관 ○층 ○○센터
  다. 대상: 본청 ○○ 담당 장학관 및 장학사(○명), ○○ 관계자
  라. 내용
    - ○○ 기본 운영 계획 수립
    - 종목별 운영 및 규칙 구체화
  마. 행정사항
    - 회의자료 당일 배부 예정.  끝.`,
  IN_PAY: `1. 관련: ○○과-○○○○(20○○. ○. ○.)
2. 20○○년 ○월 ○○ 검토수당을 다음과 같이 지급하고자 합니다.
  가. 지급대상: ○○ 모니터링단 ○명
  나. 검토내용: ○○ 공개 여부 및 충실도 모니터링
  다. 지급금액: 금○○○,000원(금○○만원)
    - 내역: ○○,000원x○명=○○○,000원

붙임  1. ○○ 모니터링단 명단 1부.
      2. ○월 결과 보고서 1부.  끝.`,
  IN_REPLY: `1. 관련: ○○○ 의원실(요구서 번호-○○○○)
2. ○○○ 의원실 요구자료를 다음과 같이 제출합니다.
  가. 요구자료
    - ○○ 신고 및 조치 현황
  나. 답변내용: [붙임 2, 3] 참조
  다. 제출방법: 이메일 제출

붙임  1. ○○○ 의원실 요구서 1부.
      2. ○○○ 의원실 요구 답변서 1부.
      3. 첨부자료 1부.  끝.`,
  SC_NOTICE: `1. 관련: 교육부 ○○과-○○○○(20○○. ○. ○.)
2. 교육부에서 ○○ 개선 방안 도출 등을 위한 「20○○년 ○○ 만족도 조사」를 실시하니 해당 학교에서는 적극 참여할 수 있도록 협조하여 주시기 바랍니다.
  가. 조사기간: 20○○. ○. ○.(○) 24:00
  나. 참여대상: 20○○년 ○○ 운영학교 학생, 학부모, 담당교사
  다. 참여방법: ○○ 홈페이지 로그인 후 배너 또는 팝업창 클릭, [붙임] 참조
  라. 문    의: ○○ 담당자(☎ ○○○-○○○-○○○○)

붙임  20○○년 ○○ 만족도 조사 참여 방법 1부.  끝.`,
  SC_APPLY: `1. 관련: ○○과-○○○○(20○○. ○. ○.)
2. 학생들의 ○○ 향상 및 ○○ 여건 개선을 위해 「20○○년 ○○ 지원 사업」을 다음과 같이 안내하니, 희망하는 학교에서는 기한 내에 신청하여 주시기 바랍니다.
  가. 사업 개요
    1) 사업명: ○○ 지원 사업
    2) 대상: 관내 국·공·사립 ○○학교 전체
    3) 교당 지원액: 금○,000,000원(금○백만원)
    ※ 교당 지원액 및 지원 학교 수는 신청 학교 수 등에 따라 변경될 수 있음
  나. 제출기한 및 절차
    1) 신청 학교 → 교육지원청: 20○○. ○. ○.(○)까지 교데통 제출(서식, 파일)
    2) 교육지원청 → 본청: 20○○. ○. ○.(○)까지 공문 제출
    3) 제출 서류: ○○ 지원 신청서 1부
  다. 행정사항
    1) ○○ 구입에만 집행하며, 인건비·간식비 등으로 사용 금지

붙임  1. ○○ 지원 사업 운영 계획 1부.
      2. ○○ 지원 사업 신청서(서식1, 2) 1부.  끝.`,
  SC_MEETING: `1. 관련: 20○○ ○○교육 주요업무계획(20○○. ○. ○.)
2. 20○○학년도 제○차 ○○ 대책 협의회를 다음과 같이 개최하니, 업무 담당자가 참석할 수 있도록 협조하여 주시기 바랍니다.
  가. 일시: 20○○. ○. ○.(○) 10:00~14:00
  나. 장소: ○○교육청 별관 ○층 ○○센터
  다. 대상
    - 본청: ○○ 담당 장학관, 장학사(○명)
    - 교육지원청: ○○ 담당 장학사(○명)
  라. 내용
    - 20○○학년도 ○○ 운영 관련 협의
  마. 행정사항
    - 회의자료 당일 배부 예정.  끝.`,
  SC_COOP: `1. 관련: ○○과-○○○○(20○○. ○. ○.) 「20○○년 ○○ 개최 안내」
2. 20○○년 ○○ 개최와 관련하여 다음과 같이 ○○ 운영을 요청하오니 원활한 행사 운영을 위하여 협조하여 주시기 바랍니다.
  가. 행사 개요
    1) 일시: 20○○. ○. ○.(○) 09:00~12:30
    2) 장소: ○○경기장
    3) 대상: 관내 초등학생 및 중학생, 교사, 보호자 등
  나. 협조 요청 사항
    1) 내용: 사전 워크숍 참석 및 본 행사 ○○ 운영
    2) 집결 및 안내: 행사 당일 08:30까지 운영본부 등록

붙임  20○○년 ○○ 운영 교사 명단 1부.  끝.`,
  SC_BUDGET: `1. 관련: ○○과-○○○○(20○○. ○. ○.)
2. ○○ 증진을 위한 「20○○학년도 ○○ 사업」 운영예산을 다음과 같이 교부하오니, 해당 학교에서는 사업 목적에 맞게 집행하여 주시기 바랍니다.
  가. 사업명: 20○○학년도 ○○ 사업
  나. 교부대상: 대상학교 ○○교
  다. 교부금액: 교당 ○,000,000원(총 ○○교, 총액 ○○,000,000원)
  라. 주요 사용 용도: ○○ 수당, 강사비, 자료비 등
  마. 행정사항
    1) 본 예산은 목적사업비로 타 용도 사용을 금하며, 관련 지침을 준수하여 집행

붙임  20○○학년도 ○○ 운영학교 선정 결과 1부.  끝.`,
  DEPT: `1. 관련: ○○과-○○○○(20○○. ○. ○., "20○○년 ○○ 계획 알림")
2. 20○○년 ○○ 계획에 포함된 ○○과 관련하여, ○○ 작성을 요청드리니 협조하여 주시기 바랍니다.
  가. 요청사항: [붙임] 서식 작성 후 ○○과로 송부
  나. 제출기한: 20○○. ○. ○.(○)

붙임  ○○ 작성 서식 1부.  끝.`,
  OUT: `1. 귀 기관의 무궁한 발전을 기원합니다.
2. 우리 교육청에서 추진하는 20○○학년도 ○○ 운영 원가계산을 의뢰하니 빠른 시일 내에 회신하여 주시기 바랍니다.

붙임  20○○학년도 ○○ 용역 과업지시서 1부.  끝.`,
  UP: `1. 관련: ○○교육지원청 ○○과-○○○○(20○○. ○. ○.)
2. 위 호와 관련하여 본교의 ○○ 신청서를 붙임과 같이 제출합니다.

붙임  ○○ 신청서 1부.  끝.`
}
const EXACT = {
  '내부결재|붙임과 같이(간단)': [EX.IN_ATTACH], '내부결재|회의·행사 개최': [EX.IN_MEETING], '내부결재|예산 교부·지급': [EX.IN_PAY],
  '내부결재|자료 제출·회신': [EX.IN_REPLY], '학교·교육지원청 발송|안내·알림': [EX.SC_NOTICE], '학교·교육지원청 발송|신청·제출 요청': [EX.SC_APPLY],
  '학교·교육지원청 발송|협조 요청': [EX.SC_COOP], '학교·교육지원청 발송|회의·행사 개최': [EX.SC_MEETING], '학교·교육지원청 발송|예산 교부·지급': [EX.SC_BUDGET],
  '타 부서 협조(대내)|협조 요청': [EX.DEPT], '타 부서 협조(대내)|신청·제출 요청': [EX.DEPT], '외부 기관 발송|의뢰·질의': [EX.OUT],
  '상급기관 제출·보고|붙임과 같이(간단)': [EX.UP], '상급기관 제출·보고|자료 제출·회신': [EX.UP]
}
const TYPE_EX = { '내부결재': [EX.IN_ATTACH], '학교·교육지원청 발송': [EX.SC_NOTICE, EX.SC_APPLY], '타 부서 협조(대내)': [EX.DEPT], '외부 기관 발송': [EX.OUT], '상급기관 제출·보고': [EX.UP] }
const FORM_EX = { '붙임과 같이(간단)': EX.IN_ATTACH, '안내·알림': EX.SC_NOTICE, '신청·제출 요청': EX.SC_APPLY, '협조 요청': EX.SC_COOP, '회의·행사 개최': EX.SC_MEETING, '예산 교부·지급': EX.SC_BUDGET, '자료 제출·회신': EX.IN_REPLY, '의뢰·질의': EX.OUT }

export function officialExamples(type, form) {
  const ex = EXACT[type + '|' + form]
  if (ex) return ex.map(e => ['이 구분·형태의 예시', e])
  const out = []
  const def = TYPE_EX[type] || []
  if (form === BODY_FORMS[0]) return def.map(e => ['이 구분의 예시', e])
  if (def.length) out.push(['이 구분의 끝맺음 예시', def[0]])
  const o = FORM_EX[form]
  if (o && !out.some(x => x[1] === o)) out.push(['이 본문 형태의 항목 예시(2번 항목의 끝맺음은 위 구분에 맞게 바꿀 것)', o])
  return out
}
export function officialSkeleton(type, form, basis) {
  const ex = officialExamples(type, form)
  if (!ex.length) return ''
  let t = ex[0][1]
  if ((basis || '').trim()) t = t.replace(/^1\. 관련: .*$/m, '1. 관련: ' + basis.trim())
  return t + '\n'
}

const COVER_RULES = `[표지 공문 본문 쓰는 법]
1. 본문은 '1. 관련: 부서명-문서번호(시행일)'로 시작하고, 용건은 '2.' 한 항목에 담는다. 목적·기대효과·예산을 3. 4. 항목으로 따로 늘어놓지 않는다. 관련 문서가 입력·자료에 없으면 '관련' 항목을 지어내지 말고 빼며, 이때 하나 남은 용건 항목은 번호 없이 쓴다.
2. 2번 항목의 첫 문장은 한 문장으로 '무엇을 어떻게 한다(해 달라)'를 밝힌다. 목적은 그 문장 앞머리에 짧게 넣는다.
3. 세부 내용은 2번 아래에 '가. 나. 다.'로 쓰되 '항목명: 내용' 형태의 개조식으로 쓴다. 끝은 명사형(~예정, ~금지, ~권장, ~제출, ~참조)으로 맺는다.
4. 한 항목 안에서 여러 개를 나열할 때는 '1) 2) 3)'이나 '-'를 쓰고, 덧붙이는 설명은 '※'로 쓴다.
5. 자세한 내용은 붙임 문서에 있으므로 일시·장소·대상·기한·방법·금액·행정사항처럼 꼭 필요한 것만 쓴다. 추진 배경, 기대효과, 일반적인 설명은 쓰지 않는다.
6. 입력·자료에 없는 항목은 만들지 않는다. 꼭 있어야 하는 값이 없을 때만 그 자리에 [확인 필요: 무엇]이라고 쓴다.`

const EDUFINE_RULES = `[에듀파인 품의 표지공문 쓰는 법]
- 구성: 1. 관련 → 2. 목적 문장(…을 다음과 같이 구입(지급·교부)하고자 합니다.) → 가. 사업명(연수명)·일시·장소·대상 → 금액(소요예산) → 예산과목 → 붙임(1. 지출품의서 1부. …)
- 금액 항목('금액:' 또는 '소요예산:')은 '금3,000,000원(금삼백만원)'으로 쓰고, 바로 아래 하위 항목 '- 내역:'에 산출식을 쓴다. 내역을 가·나 같은 별도 항목으로 만들지 않는다.
- 산출식은 '단가x수량단위=합계' 형식이다. 예: '- 내역: 20,000원x90명=1,800,000원'.
- 캡처나 엑셀의 표(품명, 수량, 단위, 단가, 금액 열)는 읽어서 산출식으로 바꾼다. 품목이 여러 개면 줄을 나눠 '품명: 단가x수량=금액'으로 쓰고 합계를 금액 항목에 쓴다. 단가x수량이 합계와 맞지 않으면 [확인 필요]로 표시한다.
- 예산과목은 내역 다음 줄에 쉼표로 나열한다(예: 교수학습활동지원, 교육과정운영, 교육과정운영지원).`

const EDUFINE_EX = `제목: 2026년 제1차 학교체육진흥위원회 참석수당 지급
1. 관련: 인성체육급식과-19397(2026. 9. 1.), -18841(2026. 8. 25.)
2. 2026년 제1차 학교체육진흥위원회 개최에 따른 참석수당을 다음과 같이 지급하고자 합니다.
  가. 일시: 2026. 8. 28.(금) 15:00~17:00
  나. 장소: 부산광역시교육청 별관2 1층 다용도회의실 1
  다. 금액: 금600,000원(금육십만원)
    - 내역: 100,000원x6명=600,000원
  라. 지급대상: ○○○ 등 6명
  마. 예산과목: 교수학습활동지원, 교육과정운영, 교육과정운영지원

붙임  1. 지출품의서 1부.
      2. 참석수당 지급내역 1부.  끝.

제목: 2026학년도 학교체육 담당자 실기 역량 강화 직무연수 물품 구입
1. 관련: 인성체육급식과-19797(2026. 9. 4.)
2. 2026학년도 학교체육 담당자 실기 역량 강화 직무연수 연수물품을 다음과 같이 구입하고자 합니다.
  가. 연수명: 2026학년도 학교체육 담당자 실기 역량 강화 직무연수
  나. 일시 및 장소: 2026. 9. 18.(금)~9. 20.(일), 부산외국어대학교 외 3개소
  다. 물품 내역: <붙임2> 물품 구입 내역 참조
    1) 재료구입(셔틀콕 외 6종): 2,050,000원
    2) 현수막(1종): 540,000원
    3) 합계: 금2,590,000원(금이백오십구만원)
  라. 예산과목: 교수학습활동지원, 교육과정운영, 교육과정운영지원

붙임  1. 지출품의서 1부.
      2. 물품구입 내역 1부.  끝.`

// ---------------- 계획·보고서 ----------------
export const PLAN_TYPES = ['일반 사업 계획', '행사·대회 운영', '체험학습·현장학습', '연수·교육·강의', '공모·예산 지원사업', '위원회·협의회 운영']
export const REPORT_TYPES = ['일반 사업 결과', '행사·대회 결과', '체험학습 결과', '연수·교육 결과']
export const TYPE_HINTS = {
  '일반 사업 계획': '추진 배경 3가지 이상, 사업 개요 표, 추진 일정(월·주별), 역할 분담, 안전·유의사항, 기대효과를 구체적으로 쓴다.',
  '행사·대회 운영': '참가 대상과 신청 방법, 시간대별 일정표, 경기(행사) 방법, 심사·시상, 안전관리와 응급 대응, 역할 분담표(담당|업무), 사후 정리를 포함한다.',
  '체험학습·현장학습': '사전 교육, 이동 방법과 인솔 체계, 안전관리·응급 대응·비상 연락망, 보험 가입, 학부모 안내(가정통신문), 우천 시 대책, 사후 평가를 포함한다.',
  '연수·교육·강의': '연수 목적, 강사·대상·일시·장소, 시간표(시간|내용|강사), 운영 방법, 준비물과 시설, 만족도 조사와 환류를 포함한다.',
  '공모·예산 지원사업': '사업 목적, 사업 내용, 월별 추진 일정, 항목별 예산 산출 근거 표, 성과 관리 지표, 정산 계획을 포함한다.',
  '위원회·협의회 운영': '설치 근거(규정), 구성과 역할, 운영 일정, 심의 안건, 회의록 작성·결과 처리 방법을 포함한다.',
  '일반 사업 결과': '계획 대비 실적(표), 주요 활동, 예산 집행 결과(계획|집행|잔액), 성과, 문제점과 개선(환류) 방안을 쓴다.',
  '행사·대회 결과': '실시 개요, 계획 대비 실적 표, 참가 현황, 시상 결과, 운영상 성과와 문제점, 다음 행사 개선 방안을 쓴다.',
  '체험학습 결과': '실시 개요, 이동·인솔 결과, 안전사고 여부, 학생·학부모 반응(수치가 있을 때만), 개선 사항을 쓴다.',
  '연수·교육 결과': '실시 개요, 참석 현황, 연수 내용, 만족도 결과(수치가 있을 때만), 활용 계획과 개선점을 쓴다.'
}
const PLAN_PROMPT = `운영계획은 보통 제목, 1. 근거, 2. 추진 배경 및 목적, 3. 사업 개요, 4. 세부 추진 계획, 5. 소요 예산, 6. 행정사항, 7. 기대효과 순으로 구성하되 주제에 맞게 조정한다.
- 추진 배경 및 목적은 3개 항목 이상으로 쓴다.
- 사업 개요에는 행사(사업)명, 일시, 장소, 대상, 운영 방식, 주관 또는 담당을 넣는다.
- 세부 추진 계획에는 사전 준비, 안전 관리, 당일 운영, 역할 분담, 사후 정리를 넣되 사업 성격에 맞지 않는 것은 뺀다.
- 기대효과는 3개 항목 이상으로 쓴다. 붙임 문서는 실제로 필요한 서식 2~4개를 제안한다.
- 각 세부 항목은 누가·언제·어디서·어떻게가 드러나게 구체적으로 쓰되, 입력에 없는 수치·고유명사는 만들지 않는다.
- 예산이 입력되지 않았으면 금액이나 '비예산'을 지어 쓰지 말고 '[확인 필요: 소요 예산]'으로 쓴다.`
const REPORT_PROMPT = `결과보고서 구성 예시: 제목, 1. 추진 개요, 2. 추진 실적, 3. 예산 집행 결과, 4. 주요 성과, 5. 문제점 및 개선 방안(환류).
- 계획 대비 실적은 구분하여 쓰고, 실적이 주어지지 않은 항목은 [실적 확인 필요]로 표시한다.
- 예산의 계획액·집행액·잔액은 계산할 수 있으면 계산하되 단위가 불명확하면 확인 필요로 표시한다.
- 성과와 만족도는 입력된 근거(수치·반응)가 있을 때만 쓴다. 추진 배경·기대효과처럼 계획서에 쓰는 항목은 넣지 않는다.`
const NOTICE_PROMPT = `가정통신문은 제목, 인사말(계절·학교 소식 한두 문장), 안내 내용(일시·장소·대상·준비물·비용 등), 협조·회신 요청, 날짜와 학교장 명의 순으로 쓴다.
- 학부모가 쉽게 이해하도록 쉬운 말로, 존댓말(…합니다, …바랍니다)로 쓴다. 행정 용어는 풀어 쓴다.
- 안내 내용은 ○ 또는 1. 2.로 짧게 나누어 쓰고, 표가 필요하면 '|'로 쓴다.
- 회신·동의가 필요하면 맨 아래에 '----- 자르는 선 -----' 다음 회신서(학년 반 번호 이름, 동의 여부 □동의 □미동의, 보호자 서명)를 넣는다.
- 날짜는 '2026. 10. 23.', 학교장 명의는 입력된 학교명으로 '○○학교장'을 쓴다. 학교명이 없으면 [확인 필요: 학교명].`
const MINUTES_PROMPT = `회의록은 제목, 1. 회의 개요(일시, 장소, 참석자, 작성자), 2. 안건, 3. 협의 내용(안건별), 4. 협의 결과(결정 사항), 5. 향후 조치 계획(담당|조치 내용|기한 표) 순으로 쓴다.
- 발언 메모를 그대로 옮기지 말고 안건별로 요지를 정리한다. 누가 말했는지는 입력에 있을 때만 쓴다.
- 결정되지 않은 사항은 '추후 재협의'로 쓰고 지어내지 않는다.`

// ---------------- 지시문 만들기 ----------------
function lines(...a) { return a.filter(x => x !== null && x !== undefined).join('\n') }
export function factsTemplate(form) { return (BODY_FORM_INFO[form] || BODY_FORM_INFO[BODY_FORMS[0]]).facts.map(x => x + ': ').join('\n') }

// d: {kind, docType, bodyForm, planType, title, recipient, basis, dept, school, facts, material(참고 글), formatRef, attachNames[]}
export function buildTask(d) {
  const title = (d.title || '').trim()
  const titleRule = title ? '입력된 제목을 그대로 쓴다' : "내용에 맞는 제목을 지어 쓴다. '…안내', '…알림', '…협조 요청', '…제출', '…계획(안)'처럼 명사로 끝낸다"
  if (d.kind === 'cover') {
    const info = DOC_TYPE_INFO[d.docType] || DOC_TYPE_INFO['내부결재']
    const form = BODY_FORM_INFO[d.bodyForm] ? d.bodyForm : BODY_FORMS[0]
    const out = ["'" + d.docType + "' 공문의 본문(표지 공문)을 작성하세요.", '', COVER_RULES, '',
      '[결재·발송 구분: ' + d.docType + ']', info.guide, '', '[본문 형태: ' + form + ']', BODY_FORM_INFO[form].guide]
    const ex = officialExamples(d.docType, form)
    if (ex.length) {
      out.push('', '[형식 예시] 구성·항목 부호·문체만 따른다. ○○ 자리와 예시 속 낱말은 옮겨 쓰지 말고 입력된 사실로 쓴다.')
      ex.forEach(([lb, e], i) => out.push('(예시 ' + (i + 1) + ' — ' + lb + ')', e, ''))
    }
    out.push('', SOURCE_RULES, '', '[출력 형식]', "첫 줄에 '제목: …'을 쓴다(" + titleRule + "). 한 줄을 띄운 뒤 본문을 '1.'부터 붙임과 '끝.'까지 쓴다. 수신·경유·발신명의·시행일자 줄과 설명은 쓰지 않는다.")
    return out.join('\n')
  }
  if (d.kind === 'edufine') {
    return lines("에듀파인 재정문서(지출품의·수당 지급·예산 교부)의 표지공문 본문을 작성하세요.", '', COVER_RULES, '', EDUFINE_RULES, '',
      '[형식 예시] 구성·문체만 따르고 날짜·금액·이름은 옮겨 쓰지 않는다.', EDUFINE_EX, '', SOURCE_RULES, '', '[출력 형식]',
      "첫 줄에 '제목: …'을 쓴다(" + titleRule + "). 한 줄을 띄운 뒤 본문을 '1.'부터 붙임과 '끝.'까지 쓴다. 설명은 쓰지 않는다.")
  }
  if (d.kind === 'plan' || d.kind === 'report') {
    const isPlan = d.kind === 'plan'
    return lines('다음 자료를 바탕으로 학교 교육행정 실무자가 바로 편집해 쓸 수 있는 완성도 높은 ' + (isPlan ? '운영 계획(안)' : '결과 보고서') + '를 작성하세요.',
      isPlan ? PLAN_PROMPT : REPORT_PROMPT, d.planType ? '[사업 유형: ' + d.planType + '] ' + (TYPE_HINTS[d.planType] || '') : '',
      (d.formatRef || '').trim() ? "[내 양식(틀) 적용] '형식 참고'로 준 양식의 항목 순서·번호 체계·표의 열 구성을 그대로 유지하고, 이전 연도의 날짜·인원·금액은 입력 정보로 교체한다. 괄호 안 작성 안내는 남기지 않는다." : '',
      '', SOURCE_RULES, '', '[출력 형식]', "첫 줄에 제목만 쓴다(" + titleRule + "). 한 줄을 띄운 뒤 '1.'부터 본문을 쓰고, 붙임이 있으면 붙임과 '끝.'까지 쓴다.")
  }
  if (d.kind === 'notice') {
    return lines('다음 자료를 바탕으로 학부모에게 보내는 가정통신문을 작성하세요.', NOTICE_PROMPT, '', SOURCE_RULES, '', '[출력 형식]',
      "첫 줄에 제목만 쓴다(" + titleRule + "). 한 줄 띄운 뒤 본문을 쓴다. 설명은 쓰지 않는다.")
  }
  if (d.kind === 'minutes') {
    return lines('다음 메모와 자료를 바탕으로 회의록을 작성하세요.', MINUTES_PROMPT, '', SOURCE_RULES, '', '[출력 형식]',
      "첫 줄에 제목만 쓴다(" + titleRule + "). 한 줄 띄운 뒤 '1.'부터 쓴다.")
  }
  return ''
}

export function buildUserMessage(d, masked) {
  const m = s => masked ? masked(s) : s
  const out = []
  out.push('[문서 종류] ' + (KIND_LABEL[d.kind] || '') + (d.kind === 'cover' ? ' / ' + d.docType + ' / ' + d.bodyForm : '') + (d.planType ? ' / ' + d.planType : ''))
  if ((d.title || '').trim()) out.push('[제목] ' + d.title.trim())
  if ((d.recipient || '').trim()) out.push('[수신·대상] ' + m(d.recipient.trim()))
  if ((d.basis || '').trim()) out.push('[관련 근거] ' + m(d.basis.trim()))
  if ((d.dept || '').trim()) out.push('[담당 부서·학교] ' + m(d.dept.trim()))
  if ((d.school || '').trim()) out.push('[학교명] ' + d.school.trim())
  if ((d.attachNames || '').trim()) out.push('[붙임 문서명] ' + m(d.attachNames.trim()))
  out.push('', '[담을 내용 — 작성자가 직접 적은 사실(가장 우선)]', m((d.facts || '').trim()) || '(없음 — 참고 자료에서 찾아 쓸 것)')
  if ((d.material || '').trim()) out.push('', '[참고 자료 — 붙여넣은 글·첨부 파일에서 읽은 글]', m(d.material.trim()))
  if ((d.formatRef || '').trim()) out.push('', '[형식 참고 — 구성과 문체만 참고, 사실은 가져오지 말 것]', m(d.formatRef.trim()))
  return out.join('\n')
}

// 다른 AI 사이트에 붙여넣을 한 덩어리 요청문
export function buildExternalPrompt(d, attachList = []) {
  const parts = ['아래 [작성 지시]와 [표기 규칙]에 따라 문서를 작성해 주세요. 설명 없이 결과 문서만 출력해 주세요.', '',
    '[작성 지시]', buildTask(d), '', NOTATION_RULES.replace('- ' + MASK_NOTE, ''), '', buildUserMessage(d)]
  if (attachList.length) parts.push('', '[함께 올린 파일] ' + attachList.join(', ') + ' — 이 대화창에 직접 첨부해 주세요.')
  return parts.join('\n')
}

// ---------------- 다듬기 ----------------
export const REFINES = [
  ['더 간결하게(개조식)', '개조식으로 더 간결하게 줄이세요. 사실·숫자·날짜는 그대로 둡니다.'],
  ['행정사항 추가', '행정사항 항목을 추가하고 유의점을 1) 2)로 나누어 정리하세요.'],
  ['제출기한·절차 추가', '제출기한 및 절차 항목을 추가하세요(학교 → 교육지원청 → 본청).'],
  ['문의처 추가', '문의처 항목을 마지막 항목으로 추가하세요.'],
  ['내부결재용으로', '내부결재용으로 바꾸세요(2번 항목을 ‘…하고자 합니다.’로 끝내고 협조 요청 표현은 삭제).'],
  ['학교 발송용으로', '학교 발송용으로 바꾸세요(2번 항목을 ‘…하니, …하여 주시기 바랍니다.’로 끝냄).'],
  ['맞춤법·띄어쓰기만', '의미·사실·숫자는 바꾸지 말고 맞춤법, 띄어쓰기, 공문체만 바로잡으세요.']
]
export const EDIT_LOG_MARK = '=====수정 내역====='
const EDIT_PRINCIPLES = `[가장 중요한 원칙]
1. 수정 요청을 가장 우선해서, 하나도 빠뜨리지 않고 반영한다. 요청에 적힌 날짜·시간·금액·인원·문구는 작성자가 직접 지시한 사실이다.
2. 요청이 특정한 곳을 가리키면 그곳만 고치고 나머지는 글자·숫자·순서를 그대로 둔다. 문서 전체에 대한 요청이면 전체에 적용하되 사실·숫자·날짜·고유명사·문서번호는 바꾸지 않는다.
3. 지우거나 넣은 뒤에는 항목 부호(가. 나. 다. / 1) 2) 3))를 차례대로 다시 매긴다. 붙임을 넣거나 빼면 붙임 번호와 '끝.' 자리도 맞춘다.
4. 요청을 실행하는 데 꼭 필요한데 주어지지 않은 값만 [확인 필요: 무엇]으로 쓴다.
5. 날짜에 요일을 붙일 때는 실제 달력에 맞춘다.`
const EDIT_OUTPUT = `
[출력 형식]
- 먼저 고친 문서를 쓴다. 머리말·설명·코드블록 없이 문서만 쓴다.
- 그다음 줄에 정확히 '${EDIT_LOG_MARK}'이라고 쓴다.
- 그 아래에 수정 요청 하나마다 한 줄씩 '반영: 무엇을 어떻게' 또는 '미반영: 무엇을, 왜'라고 쓴다.`
export const EDIT_SYSTEM = '너는 교육행정 공문·문서 교정 담당자다. 작성자가 준 [현재 문서]를 [수정 요청]대로 고친다.\n\n' + EDIT_PRINCIPLES + '\n' + NOTATION_RULES + EDIT_OUTPUT

export function editRequestText(doc, request) {
  const items = String(request || '').split('\n').map(s => s.trim()).filter(Boolean)
  const req = items.length <= 1 ? '(요청 1) ' + (items[0] || '') : items.map((s, i) => '(요청 ' + (i + 1) + ') ' + s).join('\n')
  return '[현재 문서 시작]\n' + doc.replace(/\n+$/, '') + '\n[현재 문서 끝]\n\n[수정 요청] — 아래 요청을 하나도 빠뜨리지 말고 반영하세요.\n' + req +
    "\n\n고친 문서 전체를 쓰고, 이어서 '" + EDIT_LOG_MARK + "'과 요청별 반영 결과를 쓰세요."
}
export function splitEditResult(text) {
  text = String(text || '').replace(/\r\n?/g, '\n')
  let m = /^[ \t]*[=\-─━]{3,}[ \t]*수정[ \t]*내역[ \t]*[=\-─━]{3,}[ \t]*$/m.exec(text)
  if (!m) {
    const all = [...text.matchAll(/^[ \t]*[[【<]?[ \t]*수정[ \t]*내역[ \t]*[\]】>]?[ \t]*[:：]?[ \t]*$/gm)]
    m = all.length ? all[all.length - 1] : null
  }
  let doc = text, log = ''
  if (m) { doc = text.slice(0, m.index); log = text.slice(m.index + m[0].length) }
  doc = doc.replace(/^[ \t]*\[현재 문서 (?:시작|끝)\][ \t]*\n?/gm, '')
  return { doc: doc.replace(/^\n+|\n+$/g, ''), log: log.trim() }
}
// 바뀐 줄 비교(간단한 LCS)
export function diffLines(before, after) {
  const prep = t => String(t || '').split('\n').map(x => x.replace(/\s+$/, '')).filter(x => x.trim())
  const a = prep(before), b = prep(after)
  const ka = a.map(x => x.trim().replace(/\s+/g, ' ')), kb = b.map(x => x.trim().replace(/\s+/g, ' '))
  const n = a.length, mm = b.length
  const L = Array.from({ length: n + 1 }, () => new Int32Array(mm + 1))
  for (let i = n - 1; i >= 0; i--) for (let j = mm - 1; j >= 0; j--) L[i][j] = ka[i] === kb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
  const out = []; let i = 0, j = 0, rem = 0, add = 0
  while (i < n && j < mm) {
    if (ka[i] === kb[j]) { i++; j++ } else if (L[i + 1][j] >= L[i][j + 1]) { out.push('－ ' + a[i].trim()); rem++; i++ } else { out.push('＋ ' + b[j].trim()); add++; j++ }
  }
  while (i < n) { out.push('－ ' + a[i++].trim()); rem++ }
  while (j < mm) { out.push('＋ ' + b[j++].trim()); add++ }
  return { rem, add, text: out.join('\n') }
}

// ---------------- 서식 정리 ----------------
const KO_DIGIT = '영일이삼사오육칠팔구', KO_SMALL = ['', '십', '백', '천'], KO_BIG = ['', '만', '억', '조', '경']
export function numKorean(n) {
  n = Math.trunc(Number(n))
  if (!n) return '영'
  let sign = n < 0 ? '마이너스 ' : ''
  n = Math.abs(n)
  let out = '', g = 0
  while (n > 0 && g < KO_BIG.length) {
    const part = n % 10000
    if (part) {
      let chunk = ''
      String(part).split('').reverse().forEach((ch, i) => { const d = +ch; if (d) chunk = KO_DIGIT[d] + KO_SMALL[i] + chunk })
      out = chunk + KO_BIG[g] + out
    }
    n = Math.floor(n / 10000); g++
  }
  return sign + out
}
const comma = n => Number(n).toLocaleString('en-US')
export function annotateAmounts(text) {
  return String(text || '').split('\n').map(line => line.includes('|') || /x|×|\*/.test(line) && /=/.test(line) ? line :
    line.replace(/(금)?(?<![\d,.])(\d{1,3}(?:,\d{3})+|\d{4,})\s*원(?!\s*\()/g, (m0, g, digits) => {
      const v = parseInt(digits.replace(/,/g, ''), 10)
      return isNaN(v) ? m0 : '금' + comma(v) + '원(금' + numKorean(v) + '원)'
    })).join('\n')
}
const ITEM_PATTERNS = [/^\d{1,2}\.(?:\s|$)/, /^[가-하]\.(?:\s|$)/, /^\d{1,2}\)(?:\s|$)/, /^[가-하]\)(?:\s|$)/, /^\(\d{1,2}\)(?:\s|$)/, /^\([가-하]\)(?:\s|$)/, /^[①-⑳]/, /^[㉮-㉻]/]
export function itemLevel(line) { const s = String(line).trim(); for (let i = 0; i < ITEM_PATTERNS.length; i++) if (ITEM_PATTERNS[i].test(s)) return i; return null }
function stripMarkdown(t) {
  return String(t || '').replace(/^\s*```.*$/gm, '').replace(/^\s{0,3}#{1,6}\s*/gm, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*\*\*|__/g, '').replace(/^(\s*)[*+]\s+/gm, '$1- ')
}
function normalizeDates(t) { return t.replace(/\b(20\d{2})[-./](\d{1,2})[-./](\d{1,2})\b(?!\.)/g, (m, y, mo, d) => y + '. ' + (+mo) + '. ' + (+d) + '.') }
function normalizeTimes(t) {
  t = t.replace(/(오전|오후)\s*(\d{1,2})\s*시(?:\s*(\d{1,2})\s*분)?/g, (m, ap, hh, mi) => {
    let h = +hh; if (ap === '오후' && h < 12) h += 12; if (ap === '오전' && h === 12) h = 0
    return String(h % 24).padStart(2, '0') + ':' + String(+(mi || 0) % 60).padStart(2, '0')
  })
  return t.replace(/(?<![\d:])(\d{1,2})\s*시\s*(\d{1,2})\s*분/g, (m, hh, mi) => String(+hh % 24).padStart(2, '0') + ':' + String(+mi % 60).padStart(2, '0'))
}
function thousands(t) { return t.replace(/(?<![\d,.])(\d{4,})\s*원/g, (m, d) => comma(d) + '원') }
function normalizeItems(t) {
  return t.split('\n').map(ln => {
    if (ln.includes('|')) return ln
    const lv = itemLevel(ln)
    if (lv === null) {
      // '-', '※' 줄은 들여쓰기를 그대로 둡니다
      return ln
    }
    return '  '.repeat(lv) + ln.trim()
  }).join('\n')
}
function normalizeAttach(t) {
  const out = []; let inA = false
  for (const ln of t.split('\n')) {
    const m = /^\s*붙임\s*[:：]?\s*(.*)$/.exec(ln)
    const dot = x => x.replace(/(\d+\s*부)\s*$/, '$1.')
    if (m && !/^\s*붙임과/.test(ln)) { out.push('붙임  ' + dot(m[1])); inA = true; continue }
    if (inA && /^\s*\d{1,2}\.\s/.test(ln)) { out.push('      ' + dot(ln.trim())); continue }
    if (ln.trim()) inA = false
    out.push(ln)
  }
  return out.join('\n')
}
const END_RE = /[ \t]*끝\.[ \t]*$/
function stripEnd(t) {
  const L = String(t || '').replace(/\s+$/, '').split('\n')
  while (L.length && !L[L.length - 1].trim()) L.pop()
  if (L.length) { L[L.length - 1] = L[L.length - 1].replace(END_RE, ''); if (!L[L.length - 1].trim()) L.pop() }
  return L.join('\n').replace(/\s+$/, '')
}
export function ensureEnd(t) {
  const body = stripEnd(t)
  if (!body) return t
  const L = body.split('\n')
  if (L[L.length - 1].includes('|')) L.push('끝.'); else L[L.length - 1] = L[L.length - 1].replace(/\s+$/, '') + '  끝.'
  return L.join('\n') + '\n'
}
const WDS = '일월화수목금토'
function realWd(y, m, d) { const x = new Date(y, m - 1, d); return x.getMonth() === m - 1 ? WDS[x.getDay()] : null }
function defYear(t) { const m = /20\d{2}/.exec(t || ''); return m ? +m[0] : new Date().getFullYear() }
export function weekdayMismatches(t) {
  const out = []
  for (const m of String(t || '').matchAll(/(20\d{2})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?\s*\(([월화수목금토일])\)/g)) {
    const r = realWd(+m[1], +m[2], +m[3]); if (r && r !== m[4]) out.push(m[0].trim() + ' → 실제 ' + r + '요일')
  }
  const y0 = defYear(t)
  for (const m of String(t || '').matchAll(/(?:(20\d{2})\s*년\s*)?(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*\(([월화수목금토일])\)/g)) {
    const r = realWd(m[1] ? +m[1] : y0, +m[2], +m[3]); if (r && r !== m[4]) out.push(m[0].trim() + ' → 실제 ' + r + '요일')
  }
  return out
}
export function fixWeekdays(t) {
  let n = 0
  t = String(t || '').replace(/(20\d{2})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?\s*\(([월화수목금토일])\)/g, (m0, y, mo, d, w) => {
    const r = realWd(+y, +mo, +d); if (r && r !== w) { n++; return m0.slice(0, -2) + r + ')' } return m0
  })
  // 연도 없는 '10. 23.(금)'은 문서 속 연도(없으면 올해)로 봅니다
  const y0 = defYear(t)
  t = t.replace(/(?<![\d.]\s?)(?<!20\d{2}\.\s{0,2})\b(\d{1,2})\.\s*(\d{1,2})\.\s*\(([월화수목금토일])\)/g, (m0, mo, d, w) => {
    const r = realWd(y0, +mo, +d); if (r && r !== w) { n++; return m0.slice(0, -2) + r + ')' } return m0
  })
  return { text: t, count: n }
}
export const SCOPE_RE = /^\s*[“"‘']?\s*본 공문은\s.*발송\s*[”"’']?\s*$/
export function applyScope(text, phrase = '') {
  const body = String(text || '').split('\n').filter(l => !SCOPE_RE.test(l)).join('\n').replace(/\s+$/, '')
  const out = phrase ? (body ? body + '\n\n' + phrase : phrase) : body
  return out ? out + '\n' : ''
}
export const SCHOOL_LEVELS = ['유', '초', '중', '고', '특수']
const SINGLE = { 유: '유치원', 초: '초등학교', 중: '중학교', 고: '고등학교', 특수: '특수학교' }
export function buildScope(levels, sender, mode, reach) {
  sender = (sender || '').trim() || '시교육청'
  let target
  if (mode === 'office') target = '교육(지원)청'
  else {
    const p = SCHOOL_LEVELS.filter(k => (levels || []).includes(k))
    const lv = !p.length ? '' : p.length === 1 ? SINGLE[p[0]] : p.join('·') + (['초', '고'].includes(p[p.length - 1]) ? '등학교' : '학교')
    if (reach === '해당') target = lv ? '해당 ' + lv : '해당학교'
    else if (lv) target = '전 ' + lv
    else return ''
  }
  return '“본 공문은 ' + sender + '에서 ' + target + '까지 발송”'
}

export function formatCleanup(text, { end = true, scope = '' } = {}) {
  const notes = []
  let t = applyScope(text, '')
  t = stripMarkdown(t)
  t = normalizeDates(t)
  const before = t
  t = normalizeTimes(t)
  if (t !== before) notes.push('시간을 24시간제로 바꿨습니다')
  t = thousands(t)
  t = normalizeItems(t)
  t = normalizeAttach(t)
  t = t.replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{4,}/g, '\n\n\n').trim() + '\n'
  const fw = fixWeekdays(t)
  t = fw.text
  if (fw.count) notes.push('요일 ' + fw.count + '곳을 날짜에 맞게 고쳤습니다')
  if (end) t = ensureEnd(t)
  if (scope) t = applyScope(t, scope)
  return { text: t, notes }
}

// AI가 본문 앞에 쓴 '제목: …', '수신: …' 줄을 떼어 냅니다.
const HEADER_LINE_RE = /^\s*[[【(]?\s*(제\s*목|수\s*신(?:\s*자)?|경\s*유|발\s*신(?:\s*명\s*의)?|시\s*행(?:\s*일\s*자)?|문\s*서\s*번\s*호)\s*[\]】)]?\s*(?:[:：]\s*|\s{2,}|\t\s*|$)(.*)$/
export function splitHeader(text) {
  const L = stripMarkdown(text).replace(/\r\n?/g, '\n').split('\n')
  let title = '', recv = '', i = 0
  for (; i < L.length; i++) {
    const s = L[i].trim()
    if (!s) continue
    if (itemLevel(s) !== null) break
    const m = HEADER_LINE_RE.exec(s)
    if (!m) break
    const key = m[1].replace(/\s+/g, '')
    if (key === '제목' && !title) title = m[2].trim()
    else if (key.startsWith('수신') && !recv) recv = m[2].trim()
  }
  let rest = L.slice(i)
  if (!title && rest.length) {
    const head = rest[0].trim()
    const nxt = (rest.slice(1).find(x => x.trim()) || '').trim()
    if (head && itemLevel(head) === null && !head.includes('|') && head.length <= 90 && !/^(붙임|※|-)/.test(head) && /^(1\.\s|○|가정|안녕)/.test(nxt)) {
      title = head; rest = rest.slice(1)
    }
  }
  return { title, recv, body: rest.join('\n').replace(/^\n+|\n+$/g, '') }
}

// ---------------- 자동 점검 ----------------
function orderErrors(L) {
  const errs = []; let eh = null, en = null
  for (const ln of L) {
    const s = ln.trim()
    if (/^\d{1,2}\.\s/.test(s)) { eh = en = null; continue }
    let m = /^([가-하])\.\s/.exec(s)
    if (m) {
      const idx = '가나다라마바사아자차카타파하'.indexOf(m[1])
      if (idx === 0) eh = 1
      else if (eh === null || idx !== eh) { errs.push('‘' + ('가나다라마바사아자차카타파하'[eh ?? 0] || '가') + '.’ 차례에 ‘' + m[1] + '.’'); eh = idx + 1 } else eh++
      en = null; continue
    }
    m = /^(\d{1,2})\)\s/.exec(s)
    if (m) {
      const n = +m[1]
      if (n === 1) en = 2
      else if (en === null || n !== en) { errs.push('‘' + (en || 1) + ')’ 차례에 ‘' + n + ')’'); en = n + 1 } else en++
    }
  }
  return errs
}
export function checkDoc(body, { kind = 'cover', docType = '내부결재', title = '', basis = '' } = {}) {
  const text = applyScope(body || '', '').replace(/\s+$/, '')
  if (!text.trim()) return [['오류', '본문이 비어 있습니다.']]
  const issues = []
  const L = text.split('\n'), nonempty = L.filter(l => l.trim())
  const cover = kind === 'cover' || kind === 'edufine'
  const first = nonempty[0].trim()
  const att = L.findIndex(l => /^\s*붙임(\s|$)/.test(l))
  const main = att >= 0 ? L.slice(0, att) : L
  const attach = att >= 0 ? L.slice(att).filter(l => l.trim()) : []
  const mainText = main.join('\n'), flat = mainText.replace(/\s+/g, ' ')
  if (cover) {
    if (HEADER_LINE_RE.test(first) && itemLevel(first) === null) issues.push(['주의', '본문 첫 줄에 제목·수신 줄이 있습니다. 제목은 위쪽 제목 칸에 따로 적습니다.'])
    const nums = [...mainText.matchAll(/^(\d{1,2})\.\s/gm)].map(m => +m[1])
    if (nums.length && nums.join() !== nums.map((_, i) => i + 1).join()) issues.push(['확인', '항목 번호가 [' + nums.join(', ') + '] 순서입니다. 번호 누락·중복을 확인하세요.'])
    if (nums.length > 3) issues.push(['안내', '최상위 항목이 ' + nums.length + '개입니다. 표지 공문은 보통 1. 관련, 2. 용건 두 항목으로 쓰고 세부 내용은 가. 나. 다.로 둡니다.'])
    if (kind === 'cover' && docType === '내부결재' && /주시[기길]\s*바랍니다/.test(flat)) issues.push(['확인', '내부결재인데 ‘…주시기 바랍니다’ 표현이 있습니다. 발송 문서라면 결재·발송 구분을 바꾸세요.'])
    if (kind === 'cover' && ['학교·교육지원청 발송', '타 부서 협조(대내)', '외부 기관 발송'].includes(docType) && !flat.includes('바랍니다') && /하고자\s*합니다/.test(flat)) issues.push(['확인', '발송 문서인데 ‘…하고자 합니다’(내부결재 표현)로 끝납니다.'])
    if (kind === 'cover' && docType === '외부 기관 발송' && !flat.includes('귀 기관')) issues.push(['안내', "외부 기관 문서는 보통 '1. 귀 기관의 무궁한 발전을 기원합니다.'로 시작합니다."])
    const docNums = [...String(basis || '').matchAll(/-\s*(\d{2,6})/g)].map(m => m[1])
    if (docNums.length && !docNums.some(n => mainText.includes(n))) issues.push(['확인', '관련 근거에 적은 문서번호가 본문에 없습니다.'])
  }
  const ord = orderErrors(main)
  if (ord.length) issues.push(['확인', '항목 부호 순서를 확인하세요: ' + ord.slice(0, 3).join(', ')])
  const todo = (text.match(/\[(?:확인 필요|실적 확인 필요|판독 불가)[^\]]*\]/g) || []).length
  if (todo) issues.push(['확인', '[확인 필요] 표시가 ' + todo + '곳 있습니다. 결재 전에 모두 채우세요.'])
  const blanks = L.filter(l => /○{2,}|20○○|○\.\s*○\.|\(○\)/.test(l)).length
  if (blanks) issues.push(['확인', '채우지 않은 ○○ 빈칸이 ' + blanks + '줄에 남아 있습니다.'])
  if (/〔(?:주민번호|휴대전화|전자우편|번호)\d+〕/.test(text)) issues.push(['확인', '가려 둔 연락처 표시(〔번호1〕 등)가 남아 있습니다.'])
  if (/\*\*|^#{1,6}\s|```/m.test(text)) issues.push(['주의', '마크다운 기호가 남아 있습니다. [서식 정리]를 누르세요.'])
  if (/\b20\d{2}-\d{1,2}-\d{1,2}\b/.test(text)) issues.push(['주의', '2026-10-12 형태의 날짜가 있습니다. 공문 표기는 2026. 10. 12. 입니다.'])
  if (/(오전|오후)\s*\d{1,2}\s*시/.test(text)) issues.push(['주의', '‘오전/오후 ○시’ 표기가 있습니다. 공문은 24시간제(17:00)로 씁니다.'])
  if (/(?<![\d,.])\d{4,}\s*원/.test(text)) issues.push(['주의', '천 단위 구분(,)이 없는 금액이 있습니다.'])
  const noKo = [...mainText.matchAll(/(?<![\d,.])(\d{1,3}(?:,\d{3})+)\s*원(?!\s*\()/g)].filter(m => !/[x×=]/.test(mainText.slice(Math.max(0, m.index - 12), m.index + 20))).length
  if (cover && noKo) issues.push(['안내', '한글 병기가 없는 금액이 ' + noKo + '건 있습니다. [금액 한글 병기]를 쓸 수 있습니다.'])
  for (const b of weekdayMismatches(text)) issues.push(['주의', '요일 불일치: ' + b])
  if (cover || kind === 'plan' || kind === 'report') {
    if (!/끝\.\s*$/.test(nonempty[nonempty.length - 1])) issues.push(['주의', "마지막 줄 끝에 '끝.' 표시가 없습니다. [서식 정리]를 누르세요."])
    if ((text.match(/(?:^|\s)끝\.\s*$/gm) || []).length > 1) issues.push(['확인', "'끝.' 표시가 두 번 이상 있습니다."])
  }
  if (attach.length) {
    const bad = [], ordN = []
    for (const ln of attach) {
      let core = ln.replace(END_RE, '').trim().replace(/^붙임\s*/, '')
      const m = /^(\d{1,2})\.\s*(.*)$/.exec(core)
      if (m) { ordN.push(+m[1]); core = m[2] }
      if (core && !/\d+\s*부\.?$/.test(core)) bad.push(core.slice(0, 20))
    }
    if (bad.length) issues.push(['안내', "붙임 줄이 '○○ 1부.'로 끝나지 않습니다: " + bad.slice(0, 3).join(' / ')])
    if (ordN.length && ordN.join() !== ordN.map((_, i) => i + 1).join()) issues.push(['확인', '붙임 번호가 [' + ordN.join(', ') + '] 순서입니다.'])
    if (attach.length === 1 && ordN.length) issues.push(['안내', "붙임이 하나뿐이면 번호 없이 '붙임  ○○ 1부.'로 씁니다."])
  } else if (cover && /붙임과 같이|\[붙임|<붙임|붙임\s*참조/.test(mainText)) issues.push(['확인', '본문에서 붙임을 가리키는데 붙임 줄이 없습니다.'])
  for (const [re, fmt] of [[/제\s*(\d{1,3})\s*차/g, '제$차'], [/(20\d{2})\s*학년도/g, '$학년도']]) {
    const t1 = new Set([...String(title).matchAll(re)].map(m => m[1])), b1 = new Set([...mainText.matchAll(re)].map(m => m[1]))
    if (t1.size && b1.size && ![...t1].some(x => b1.has(x))) issues.push(['확인', '제목은 ‘' + [...t1].map(x => fmt.replace('$', x)).join(', ') + '’인데 본문은 ‘' + [...b1].map(x => fmt.replace('$', x)).join(', ') + '’입니다.'])
  }
  if (!issues.length) issues.push(['양호', '자동 점검에서 걸러진 항목이 없습니다. 사실·날짜·금액은 직접 확인하세요.'])
  return issues
}
