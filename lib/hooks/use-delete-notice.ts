'use client'

import { useState, useTransition } from 'react'

import { deleteNoticeAction } from '@/app/(main)/(app)/events/notice-actions'

// 삭제 확인 창, 처리 중 상태, 실패 문구를 묶는다. 성공하면 서버가 목록을 다시 내려 준다.
export function useDeleteNotice(eventId: string, noticeId: string) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const remove = () => {
    setMessage(null)
    startTransition(async () => {
      const result = await deleteNoticeAction(eventId, noticeId)
      setMessage(result.message)
    })
  }

  return { isConfirmOpen, setIsConfirmOpen, message, isPending, remove }
}
