'use client'

import { useState } from 'react'

import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { USER_STATUS } from '@/lib/constants/status'
import type { AdminUserRow } from '@/lib/data/repository'

// 사용자 관리 화면의 상세 창, 정지·해제 확인, 안내 문구 상태를 묶는다.
// 정지·해제는 확인 창까지 동작하고, 실제 저장은 DB 연결 단계에서 한다.
export function useUserManager() {
  const [detail, setDetail] = useState<AdminUserRow | null>(null)
  const [toggleTarget, setToggleTarget] = useState<AdminUserRow | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const resumeMode = toggleTarget?.status === USER_STATUS.SUSPENDED

  return {
    detail,
    toggleTarget,
    notice,
    resumeMode,
    openDetail: (row: AdminUserRow) => setDetail(row),
    closeDetail: () => setDetail(null),
    askToggle: (row: AdminUserRow) => setToggleTarget(row),
    dismissToggle: () => setToggleTarget(null),
    confirmToggle: () => {
      setToggleTarget(null)
      setNotice(ADMIN_MESSAGES.ACTION_PENDING)
    },
  }
}
