import Link from 'next/link'
import { Home, LogOut } from 'lucide-react'

import { Avatar } from '@/components/admin/admin-media'
import { LogoutButton } from '@/components/logout-button'
import { Button } from '@/components/ui/button'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { HOME_PATH } from '@/lib/constants/routes'

export type SidebarAccountProps = {
  displayName: string
  avatarUrl: string | null
}

const ACTION_CLASS =
  'w-full justify-start text-slate-300 hover:bg-slate-800 hover:text-white'

// 로그인한 관리자의 간단한 정보(이름, 역할)만 보여 준다. 이메일은 노출하지 않는다.
function AccountSummary({ displayName, avatarUrl }: SidebarAccountProps) {
  return (
    <div className="flex items-center gap-3 px-1">
      <Avatar src={avatarUrl} name={displayName} />
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium text-white">
          {displayName}
        </span>
        <span className="text-xs text-slate-400">
          {ADMIN_MESSAGES.ROLE_LABEL}
        </span>
      </div>
    </div>
  )
}

// 사이드바 하단: 로그인 정보, 내 홈 이동, 로그아웃. 개발 표시 아이콘과 겹치지 않도록 아래 여백을 둔다.
export function SidebarAccount(props: SidebarAccountProps) {
  return (
    <div className="flex flex-col gap-2 border-t border-slate-700 pb-12 pt-4 md:mt-auto">
      <AccountSummary {...props} />
      <Button asChild variant="ghost" size="sm" className={ACTION_CLASS}>
        <Link href={HOME_PATH}>
          <Home aria-hidden />
          {ADMIN_MESSAGES.GO_HOME}
        </Link>
      </Button>
      <LogoutButton variant="ghost" className={ACTION_CLASS}>
        <LogOut aria-hidden />
        {ADMIN_MESSAGES.LOGOUT}
      </LogoutButton>
    </div>
  )
}
