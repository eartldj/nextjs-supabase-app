// 일시는 DB에 timestamptz로 저장하고, 화면에는 한국 시간으로 보여 준다 (ROADMAP Task 016).
export const DISPLAY_TIME_ZONE = 'Asia/Seoul'
export const DISPLAY_LOCALE = 'ko-KR'
// 한국은 서머타임이 없어 고정 오프셋으로 입력값을 해석한다
export const DISPLAY_UTC_OFFSET = '+09:00'
