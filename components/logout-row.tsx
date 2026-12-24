import { LogOut } from 'lucide-react'

import { LogoutButton } from '@/components/logout-button'
import { SETTINGS_MESSAGES } from '@/lib/constants/settings-messages'

// 설정 화면의 한 줄 로그아웃 메뉴.
export function LogoutRow() {
  return (
    <LogoutButton
      variant="ghost"
      size="default"
      className="h-14 w-full justify-start gap-3 px-0 text-base font-normal hover:bg-transparent"
    >
      <LogOut aria-hidden className="!size-5" />
      {SETTINGS_MESSAGES.LOGOUT}
    </LogoutButton>
  )
}
