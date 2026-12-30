'use client'

import { useState } from 'react'

import { createNoticeAction } from '@/app/(main)/(app)/events/notice-actions'
import { NoticeForm } from '@/components/event/notice-form'
import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'

// 주최자용 공지 작성. 닫힌 상태에서는 버튼만 보인다.
export function NoticeComposer({ eventId }: { eventId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  if (!isOpen) {
    return (
      <Button type="button" variant="outline" onClick={() => setIsOpen(true)}>
        {EVENT_MESSAGES.NOTICE_WRITE}
      </Button>
    )
  }
  return (
    <NoticeForm
      title={EVENT_MESSAGES.NOTICE_WRITE_TITLE}
      submitLabel={EVENT_MESSAGES.NOTICE_SUBMIT}
      save={(content) => createNoticeAction(eventId, content)}
      onClose={() => setIsOpen(false)}
    />
  )
}
