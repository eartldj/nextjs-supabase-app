'use client'

import { Ban } from 'lucide-react'
import { useState, useTransition } from 'react'

import { runAction } from '@/lib/actions/run-action'
import { ACTION_REQUEST_FAILED_MESSAGE } from '@/lib/constants/ui-messages'
import { cancelEventAction } from '@/app/(main)/(app)/events/actions'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'

// 성공하면 서버가 상세로 보내고, 실패할 때만 문구가 남는다
function useCancelEvent(eventId: string) {
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const cancel = () => {
    setMessage(null)
    startTransition(async () => {
      const result = await runAction(() => cancelEventAction(eventId), {
        errors: null,
        message: ACTION_REQUEST_FAILED_MESSAGE,
      })
      setMessage(result.message)
    })
  }

  return { message, isPending, cancel }
}

function CancelError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="basis-full text-sm text-red-500">
      {message}
    </p>
  )
}

// 취소는 확인 창을 거친다. 삭제가 아니라 '취소됨' 상태로 남기는 동작이다.
export function EventCancelControl({ eventId }: { eventId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const { message, isPending, cancel } = useCancelEvent(eventId)
  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={isPending}
        onClick={() => setIsOpen(true)}
      >
        <Ban aria-hidden="true" />
        {isPending
          ? EVENT_MESSAGES.CANCELLING
          : EVENT_MESSAGES.FORM_CANCEL_EVENT}
      </Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={EVENT_MESSAGES.CANCEL_TITLE}
        description={EVENT_MESSAGES.CANCEL_DESCRIPTION}
        confirmLabel={EVENT_MESSAGES.CANCEL_CONFIRM}
        destructive
        onConfirm={cancel}
      />
      <CancelError message={message} />
    </>
  )
}
