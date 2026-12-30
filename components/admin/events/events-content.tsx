import { AdminAccessDenied } from '@/components/admin/admin-access-denied'
import { EventsManager } from '@/components/admin/events/events-manager'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { getRequestContext } from '@/lib/data'

// 이벤트 관리 본문. 목록은 서버에서 읽고, 검색과 필터는 화면에서 한다.
export async function EventsContent() {
  const { viewerId, repository } = await getRequestContext()
  const rows = await repository.listAdminEvents(viewerId)
  if (!rows) return <AdminAccessDenied />

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{ADMIN_MESSAGES.MENU_EVENTS}</h1>
        <p className="text-sm text-muted-foreground">
          {ADMIN_MESSAGES.EVENTS_SUBTITLE}
        </p>
      </header>
      <EventsManager rows={rows} />
    </div>
  )
}
