import { AdminSidebar } from '@/components/admin/admin-sidebar'
import { DevDataSwitch } from '@/components/dev-data-switch'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { USER_ROLE } from '@/lib/constants/role'
import { getRequestContext } from '@/lib/data'

// 관리자 화면 틀. 관리자가 아니면 메뉴 없이 본문만 보이고, 본문이 접근 불가 안내를 낸다.
// children을 항상 렌더링해야 Next.js 즉시 이동 검증이 하위 화면을 건너뛰지 않는다.
// 실제 차단은 저장소 함수가 맡고, 이 검사는 화면을 숨기는 역할이다.
export async function AdminFrame({ children }: { children: React.ReactNode }) {
  const { viewerId, repository } = await getRequestContext()
  const role = await repository.getViewerRole(viewerId)
  if (role !== USER_ROLE.ADMIN) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center p-6">
        <div className="w-full max-w-md">
          <DevDataSwitch />
          {children}
        </div>
      </div>
    )
  }
  const settings = await repository.getOwnSettings(viewerId)
  return (
    <div className="flex min-h-screen flex-col bg-muted/40 md:flex-row">
      <AdminSidebar
        displayName={settings?.displayName ?? ADMIN_MESSAGES.ROLE_LABEL}
        avatarUrl={settings?.avatarUrl ?? null}
      />
      <main className="min-w-0 flex-1 p-4 md:p-8">
        <DevDataSwitch />
        {children}
      </main>
    </div>
  )
}
