'use client'

import { unstable_rethrow } from 'next/navigation'
import { useState, useTransition } from 'react'

import {
  setRemittanceStatusAction,
  type RemittanceChange,
} from '@/app/(main)/(app)/events/settlement-actions'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { SETTLEMENT_LOG_MESSAGES } from '@/lib/constants/settlement-rpc'
import type { RemittanceStatus } from '@/lib/constants/status'

// 송금 상태 저장 중 상태와 안내 문구를 묶는다.
// 상태 값은 저장 후 서버가 다시 내려 주므로 화면에 따로 두지 않는다.
export function useRemittanceStatus(target: Omit<RemittanceChange, 'status'>) {
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const change = (status: RemittanceStatus) => {
    setMessage(null)
    startTransition(async () => {
      try {
        const result = await setRemittanceStatusAction({ ...target, status })
        setMessage(result.message)
      } catch (error) {
        // 로그인 만료 redirect는 Next.js가 처리해야 한다
        unstable_rethrow(error)
        console.error(SETTLEMENT_LOG_MESSAGES.STATUS_FAILED, error)
        setMessage(EVENT_MESSAGES.SETTLEMENT_STATUS_FAILED)
      }
    })
  }

  return { message, isPending, change }
}
