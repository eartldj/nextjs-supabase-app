import { ChevronRight, ShieldCheck } from 'lucide-react'
import Link from 'next/link'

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
    <Link href={ADMIN_PATH} className="flex h-14 items-center gap-3 text-base">
      <ShieldCheck aria-hidden className="size-5" />
      <span className="flex-1">{ADMIN_MESSAGES.ADMIN_ENTRY_LABEL}</span>
      <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
    </Link>
  )
}
