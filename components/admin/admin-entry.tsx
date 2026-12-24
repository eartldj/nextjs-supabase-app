import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { ADMIN_PATH } from '@/lib/constants/routes'
import { USER_ROLE } from '@/lib/constants/role'
import { getRequestContext } from '@/lib/data'

// 설정 화면의 관리자 진입 메뉴. 관리자 역할에서만 그린다 (일반 사용자에게는 아무것도 보이지 않는다).
export async function AdminEntry() {
  const { viewerId, repository } = await getRequestContext()
  const role = await repository.getViewerRole(viewerId)
  if (role !== USER_ROLE.ADMIN) return null

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">
        {ADMIN_MESSAGES.ADMIN_ENTRY_TITLE}
      </h2>
      <Button asChild variant="outline" className="self-start">
        <Link href={ADMIN_PATH}>{ADMIN_MESSAGES.ADMIN_ENTRY_LABEL}</Link>
      </Button>
    </section>
  )
}
