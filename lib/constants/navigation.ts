import type { LucideIcon } from 'lucide-react'
import { CalendarPlus, Home, Settings, Users } from 'lucide-react'
import {
  EVENT_NEW_PATH,
  GROUP_NEW_PATH,
  HOME_PATH,
  SETTINGS_PATH,
} from '@/lib/constants/routes'

export type BottomNavItem = {
  label: string
  href: string
  Icon: LucideIcon
}

// 로그인 후 하단 고정 메뉴. 모바일 앱처럼 주요 진입점을 한 줄에 둔다.
export const BOTTOM_NAV_ITEMS: readonly BottomNavItem[] = [
  { label: '내 홈', href: HOME_PATH, Icon: Home },
  { label: '모임', href: GROUP_NEW_PATH, Icon: Users },
  { label: '이벤트', href: EVENT_NEW_PATH, Icon: CalendarPlus },
  { label: '설정', href: SETTINGS_PATH, Icon: Settings },
]
