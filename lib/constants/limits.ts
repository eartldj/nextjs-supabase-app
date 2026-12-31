// 입력 제한값을 한곳에 모은다. 화면 검증과 DB 검사가 같은 값을 쓴다.

// 표시 이름 (ROADMAP 확정)
export const DISPLAY_NAME_MAX_LENGTH = 50

// 정원: 비워 두면 제한 없음 (PRD). 상한은 확정값 20명
export const EVENT_CAPACITY_MIN = 1
export const EVENT_CAPACITY_MAX = 20

// 카풀 좌석 수: 운전자 제외 (ROADMAP). 상한은 확정값 8석
export const CARPOOL_SEAT_MIN = 1
export const CARPOOL_SEAT_MAX = 8

// 공지 글자 수. 상한은 확정값 2000자
export const NOTICE_MAX_LENGTH = 2000

// 모임 이름과 소개 글자 수 (확정: 이름 50자, 소개 500자)
export const GROUP_NAME_MAX_LENGTH = 50
export const GROUP_DESCRIPTION_MAX_LENGTH = 500

// 이벤트 제목·장소·설명, 정산 항목 이름과 총액 제한 (확정값)
export const EVENT_TITLE_MAX_LENGTH = 50
export const EVENT_LOCATION_MAX_LENGTH = 100
export const EVENT_DESCRIPTION_MAX_LENGTH = 500
export const SETTLEMENT_TITLE_MAX_LENGTH = 50
export const SETTLEMENT_TOTAL_MAX_AMOUNT = 10000000
// 입금 계좌 (DB check와 같은 값)
export const SETTLEMENT_BANK_MAX_LENGTH = 30
export const SETTLEMENT_HOLDER_MAX_LENGTH = 50
export const SETTLEMENT_ACCOUNT_NUMBER_PATTERN = /^[0-9-]{5,30}$/

// 목록을 나눠 읽는 크기. API의 max rows(기본 1,000)보다 작아야 마지막 페이지를 알 수 있다
export const DB_PAGE_SIZE = 500

// 모임 상세의 이벤트를 한 화면에 보여 주는 개수
export const GROUP_EVENT_PAGE_SIZE = 10
