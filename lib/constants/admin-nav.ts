import type { LucideIcon } from 'lucide-react'
import { BarChart3, CalendarDays, LayoutDashboard, Users } from 'lucide-react'

import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import {
  ADMIN_EVENTS_PATH,
  ADMIN_PATH,
  ADMIN_STATS_PATH,
  ADMIN_USERS_PATH,
} from '@/lib/constants/routes'

// 접근 불가 안내를 읽고 내 홈으로 넘어가기까지의 시간
export const ADMIN_DENIED_REDIRECT_MS = 3000

export type AdminNavItem = {
  label: string
  href: string
  Icon: LucideIcon
  // 대시보드는 정확히 일치할 때만 활성화하고, 나머지는 하위 경로도 활성화한다
  exact: boolean
}

// 관리자 왼쪽 메뉴. 순서와 이름은 화면 설계표와 같다.
export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  {
    label: ADMIN_MESSAGES.MENU_DASHBOARD,
    href: ADMIN_PATH,
    Icon: LayoutDashboard,
    exact: true,
  },
  {
    label: ADMIN_MESSAGES.MENU_EVENTS,
    href: ADMIN_EVENTS_PATH,
    Icon: CalendarDays,
    exact: false,
  },
  {
    label: ADMIN_MESSAGES.MENU_USERS,
    href: ADMIN_USERS_PATH,
    Icon: Users,
    exact: false,
  },
  {
    label: ADMIN_MESSAGES.MENU_STATS,
    href: ADMIN_STATS_PATH,
    Icon: BarChart3,
    exact: false,
  },
]
