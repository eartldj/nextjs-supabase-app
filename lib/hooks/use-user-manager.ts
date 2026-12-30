'use client'

import { useState } from 'react'

import { setUserStatusAction } from '@/app/(admin)/admin/actions'
import { USER_STATUS } from '@/lib/constants/status'
import type { AdminUserRow } from '@/lib/data/repository'
import { useAdminAction } from '@/lib/hooks/use-admin-action'

// 사용자 관리 화면의 상세 창, 정지·해제 확인, 저장 상태를 묶는다.
export function useUserManager() {
  const [detail, setDetail] = useState<AdminUserRow | null>(null)
  const [toggleTarget, setToggleTarget] = useState<AdminUserRow | null>(null)
  const { notice, isPending, run } = useAdminAction()

  const resumeMode = toggleTarget?.status === USER_STATUS.SUSPENDED

  return {
    detail,
    toggleTarget,
    notice,
    isPending,
    resumeMode,
    openDetail: (row: AdminUserRow) => setDetail(row),
    closeDetail: () => setDetail(null),
    askToggle: (row: AdminUserRow) => setToggleTarget(row),
    dismissToggle: () => setToggleTarget(null),
    confirmToggle: () => {
      if (!toggleTarget) return
      const next = resumeMode ? USER_STATUS.ACTIVE : USER_STATUS.SUSPENDED
      setToggleTarget(null)
      run(() => setUserStatusAction(toggleTarget.id, next))
    },
  }
}
