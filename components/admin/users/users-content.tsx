import { AdminAccessDenied } from '@/components/admin/admin-access-denied'
import { UsersManager } from '@/components/admin/users/users-manager'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { getRequestContext } from '@/lib/data'

// 사용자 관리 본문. 표시 이름, 마스킹 이메일, 가입일, 상태만 내려온다.
export async function UsersContent() {
  const { viewerId, repository } = await getRequestContext()
  const rows = await repository.listAdminUsers(viewerId)
  if (!rows) return <AdminAccessDenied />

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{ADMIN_MESSAGES.MENU_USERS}</h1>
        <p className="text-sm text-muted-foreground">
          {ADMIN_MESSAGES.USERS_SUBTITLE}
        </p>
      </header>
      <UsersManager rows={rows} />
    </div>
  )
}
