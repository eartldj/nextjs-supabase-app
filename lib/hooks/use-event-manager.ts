'use client'

import { useState } from 'react'

import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import type { AdminEventRow } from '@/lib/data/repository'

// 이벤트 관리 화면의 상세 창, 취소 확인, 안내 문구 상태를 묶는다.
export function useEventManager() {
  const [detail, setDetail] = useState<AdminEventRow | null>(null)
  const [cancelTarget, setCancelTarget] = useState<AdminEventRow | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  return {
    detail,
    cancelTarget,
    notice,
    openDetail: (row: AdminEventRow) => setDetail(row),
    closeDetail: () => setDetail(null),
    askCancel: (row: AdminEventRow) => setCancelTarget(row),
    dismissCancel: () => setCancelTarget(null),
    confirmCancel: () => {
      setCancelTarget(null)
      setNotice(ADMIN_MESSAGES.ACTION_PENDING)
    },
  }
}
