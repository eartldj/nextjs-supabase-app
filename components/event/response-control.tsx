'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import {
  RESPONSE_STATUS,
  type ResponseStatus,
  type SelectableResponseStatus,
} from '@/lib/constants/status'

const OPTIONS: { value: SelectableResponseStatus; label: string }[] = [
  {
    value: RESPONSE_STATUS.ATTENDING,
    label: EVENT_MESSAGES.RESPONSE_ATTENDING,
  },
  { value: RESPONSE_STATUS.MAYBE, label: EVENT_MESSAGES.RESPONSE_MAYBE },
  { value: RESPONSE_STATUS.DECLINED, label: EVENT_MESSAGES.RESPONSE_DECLINED },
]

type ResponseControlProps = {
  initialStatus: ResponseStatus
  isCancelled: boolean
  isFull: boolean
  isLoggedIn: boolean
}

function ResponseNotice({ message }: { message: string }) {
  return <p className="text-sm text-muted-foreground">{message}</p>
}

// 정원이 찼을 때 참석 버튼은 막고, 미정·불참은 허용한다.
// 정원이 찼을 때 참석 버튼은 막고, 미정·불참은 허용한다. 이미 선택된 버튼은 막지 않는다.
function isOptionBlocked(
  option: SelectableResponseStatus,
  status: ResponseStatus,
  isFull: boolean,
): boolean {
  return isFull && option === RESPONSE_STATUS.ATTENDING && status !== option
}

function ResponseButtons({
  status,
  isFull,
  onChoose,
}: {
  status: ResponseStatus
  isFull: boolean
  onChoose: (next: SelectableResponseStatus) => void
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {OPTIONS.map((option) => (
        <Button
          key={option.value}
          type="button"
          variant={status === option.value ? 'default' : 'outline'}
          aria-pressed={status === option.value}
          disabled={isOptionBlocked(option.value, status, isFull)}
          onClick={() => onChoose(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}

function ResponseHints({
  isFull,
  pending,
}: {
  isFull: boolean
  pending: boolean
}) {
  return (
    <>
      {isFull && (
        <p className="text-xs text-muted-foreground">
          {EVENT_MESSAGES.RESPONSE_FULL_NOTICE}
        </p>
      )}
      {pending && (
        <p role="status" className="text-xs text-muted-foreground">
          {EVENT_MESSAGES.RESPONSE_PENDING}
        </p>
      )}
    </>
  )
}

// 참석 응답 버튼. 저장 연결은 Task 018에서 하므로 지금은 화면 상태만 바뀐다.
export function ResponseControl({
  initialStatus,
  isCancelled,
  isFull,
  isLoggedIn,
}: ResponseControlProps) {
  const [status, setStatus] = useState<ResponseStatus>(initialStatus)
  const [pending, setPending] = useState(false)

  if (!isLoggedIn)
    return <ResponseNotice message={EVENT_MESSAGES.RESPONSE_LOGIN_REQUIRED} />
  if (isCancelled)
    return <ResponseNotice message={EVENT_MESSAGES.RESPONSE_CANCELLED} />

  const choose = (next: SelectableResponseStatus) => {
    setStatus(next)
    setPending(true)
  }

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold">{EVENT_MESSAGES.RESPONSE_TITLE}</h2>
      <ResponseButtons status={status} isFull={isFull} onChoose={choose} />
      <ResponseHints isFull={isFull} pending={pending} />
    </section>
  )
}
