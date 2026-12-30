// 모바일 화면 폭. PC에서도 이 폭의 중앙 열로만 보여 준다.
export const MOBILE_MAX_WIDTH_CLASS = 'max-w-[430px]'

export const APP_FRAME_CLASS = `mx-auto flex min-h-screen w-full ${MOBILE_MAX_WIDTH_CLASS} flex-col border-x bg-background`

export const BOTTOM_NAV_HEIGHT_CLASS = 'h-16'

export const PAGE_CONTENT_CLASS = 'flex flex-1 flex-col gap-6 p-4'
// 하단 고정 메뉴에 내용이 가려지지 않도록 아래 여백을 더한다.
export const PAGE_CONTENT_WITH_BOTTOM_NAV_CLASS = `${PAGE_CONTENT_CLASS} pb-24`

// 내 홈의 목록 하나에 한 번에 보여 주는 항목 수
export const HOME_PAGE_SIZE = 3
