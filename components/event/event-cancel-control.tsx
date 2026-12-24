'use client'

import { useState } from 'react'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'

// 취소는 확인 창을 거친다. 삭제가 아니라 "취소됨" 상태로 남기는 동작이다 (Task 016).
export function EventCancelControl() {
  const [isOpen, setIsOpen] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="destructive"
        onClick={() => setIsOpen(true)}
      >
        {EVENT_MESSAGES.FORM_CANCEL_EVENT}
      </Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={EVENT_MESSAGES.CANCEL_TITLE}
        description={EVENT_MESSAGES.CANCEL_DESCRIPTION}
        confirmLabel={EVENT_MESSAGES.CANCEL_CONFIRM}
        destructive
        onConfirm={() => setMessage(EVENT_MESSAGES.CANCEL_PENDING)}
      />
      {message && (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  )
}
