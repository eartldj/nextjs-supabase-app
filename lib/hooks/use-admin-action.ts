'use client'

import { useState, useTransition } from 'react'

import type { AdminActionResult } from '@/app/(admin)/admin/actions'
import { runAction } from '@/lib/actions/run-action'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'

// 관리 동작의 진행 상태와 결과 안내. 진행 중에는 버튼을 막아 중복 요청을 방지한다.
export function useAdminAction() {
  const [notice, setNotice] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const run = (action: () => Promise<AdminActionResult>) => {
    setNotice(null)
    startTransition(async () => {
      const { message } = await runAction(action, {
        message: ADMIN_MESSAGES.ACTION_FAILED,
      })
      setNotice(message)
    })
  }

  return { notice, isPending, run }
}
