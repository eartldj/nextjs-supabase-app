'use client'

import { useState } from 'react'

import {
  cancelAdminEventAction,
  restoreAdminEventAction,
} from '@/app/(admin)/admin/actions'
import type { AdminEventRow } from '@/lib/data/repository'
import { useAdminAction } from '@/lib/hooks/use-admin-action'

// 이벤트 관리 화면의 상세 창, 취소 확인, 저장 상태를 묶는다.
export function useEventManager() {
  const [detail, setDetail] = useState<AdminEventRow | null>(null)
  const [cancelTarget, setCancelTarget] = useState<AdminEventRow | null>(null)
  const [restoreTarget, setRestoreTarget] = useState<AdminEventRow | null>(null)
  const { notice, isPending, run } = useAdminAction()

  return {
    detail,
    cancelTarget,
    restoreTarget,
    notice,
    isPending,
    openDetail: (row: AdminEventRow) => setDetail(row),
    closeDetail: () => setDetail(null),
    askCancel: (row: AdminEventRow) => setCancelTarget(row),
    dismissCancel: () => setCancelTarget(null),
    confirmCancel: () => {
      if (!cancelTarget) return
      setCancelTarget(null)
      run(() => cancelAdminEventAction(cancelTarget.id))
    },
    askRestore: (row: AdminEventRow) => setRestoreTarget(row),
    dismissRestore: () => setRestoreTarget(null),
    confirmRestore: () => {
      if (!restoreTarget) return
      setRestoreTarget(null)
      run(() => restoreAdminEventAction(restoreTarget.id))
    },
  }
}
