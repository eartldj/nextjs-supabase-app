import type { LucideIcon } from 'lucide-react'
import { CalendarPlus, Settings, Users } from 'lucide-react'

import {
  EVENT_NEW_PATH,
  GROUP_NEW_PATH,
  SETTINGS_PATH,
} from '@/lib/constants/routes'

export type HomeAction = {
  Icon: LucideIcon
  title: string
  description: string
  href: string
}

// 내 홈의 이동 버튼. 누르면 해당 화면으로 이동한다.
export const HOME_ACTIONS: readonly HomeAction[] = [
  {
    Icon: Users,
    title: '모임 만들기',
    description: '함께하는 사람들을 모임으로 묶고 초대 링크를 공유해요',
    href: GROUP_NEW_PATH,
  },
  {
    Icon: CalendarPlus,
    title: '이벤트 만들기',
    description: '제목, 일시, 장소만 입력하면 바로 이벤트를 만들어요',
    href: EVENT_NEW_PATH,
  },
  {
    Icon: Settings,
    title: '설정',
    description: '표시 이름, 화면 테마, 로그아웃을 관리해요',
    href: SETTINGS_PATH,
  },
]
