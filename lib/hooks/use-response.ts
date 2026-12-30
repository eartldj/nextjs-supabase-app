'use client'

import { useState, useTransition } from 'react'

import { respondEventAction } from '@/app/(main)/(app)/events/response-actions'
import type { SelectableResponseStatus } from '@/lib/constants/status'

// 응답 저장 중 상태와 안내 문구를 묶는다.
// 선택 값은 저장 성공 후 서버가 다시 내려 주므로 화면에 따로 두지 않는다.
export function useResponse(eventId: string) {
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const choose = (next: SelectableResponseStatus) => {
    setMessage(null)
    startTransition(async () => {
      const result = await respondEventAction(eventId, next)
      setMessage(result.message)
    })
  }

  return { message, isPending, choose }
}
