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
