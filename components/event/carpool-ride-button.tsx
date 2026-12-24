'use client'

import { useState } from 'react'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'

type CarpoolRideButtonProps = {
  canRide: boolean
  isRider: boolean
  isFull: boolean
}

function PendingNote({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="status" className="text-xs text-muted-foreground">
      {message}
    </p>
  )
}

// 탑승 취소는 좌석이 비므로 확인 창을 거친다.
function LeaveControl({ onLeft }: { onLeft: () => void }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
      >
        {EVENT_MESSAGES.CARPOOL_LEAVE}
      </Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={EVENT_MESSAGES.CARPOOL_LEAVE_TITLE}
        description={EVENT_MESSAGES.CARPOOL_LEAVE_DESCRIPTION}
        destructive
        onConfirm={onLeft}
      />
    </>
  )
}

function RideControl({
  canRide,
  isFull,
  isRider,
  onRide,
}: {
  canRide: boolean
  isFull: boolean
  isRider: boolean
  onRide: () => void
}) {
  if (isFull && !isRider) {
    return (
      <span className="text-xs text-red-500">
        {EVENT_MESSAGES.CARPOOL_SEATS_FULL}
      </span>
    )
  }
  return (
    <Button type="button" size="sm" disabled={!canRide} onClick={onRide}>
      {EVENT_MESSAGES.CARPOOL_RIDE}
    </Button>
  )
}

// 탑승 신청과 취소. 저장 연결은 Task 020에서 하며, 지금은 버튼 상태와 확인 창만 동작한다.
export function CarpoolRideButton({
  canRide,
  isRider,
  isFull,
}: CarpoolRideButtonProps) {
  const [rider, setRider] = useState(isRider)
  const [message, setMessage] = useState<string | null>(null)
  const changeRider = (next: boolean) => {
    setRider(next)
    setMessage(EVENT_MESSAGES.CARPOOL_PENDING)
  }

  return (
    <div className="flex flex-col gap-1">
      {rider ? (
        <LeaveControl onLeft={() => changeRider(false)} />
      ) : (
        <RideControl
          canRide={canRide}
          isFull={isFull}
          isRider={rider}
          onRide={() => changeRider(true)}
        />
      )}
      <PendingNote message={message} />
    </div>
  )
}
