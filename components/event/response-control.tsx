'use client'

import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import {
  RESPONSE_STATUS,
  type ResponseStatus,
  type SelectableResponseStatus,
} from '@/lib/constants/status'
import { useResponse } from '@/lib/hooks/use-response'

const OPTIONS: { value: SelectableResponseStatus; label: string }[] = [
  {
    value: RESPONSE_STATUS.ATTENDING,
    label: EVENT_MESSAGES.RESPONSE_ATTENDING,
  },
  { value: RESPONSE_STATUS.MAYBE, label: EVENT_MESSAGES.RESPONSE_MAYBE },
  { value: RESPONSE_STATUS.DECLINED, label: EVENT_MESSAGES.RESPONSE_DECLINED },
]

type ResponseControlProps = {
  eventId: string
  initialStatus: ResponseStatus
  isCancelled: boolean
  isFull: boolean
  isLoggedIn: boolean
}

function ResponseNotice({ message }: { message: string }) {
  return <p className="text-sm text-muted-foreground">{message}</p>
}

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
  isPending,
  onChoose,
}: {
  status: ResponseStatus
  isFull: boolean
  isPending: boolean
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
          disabled={isPending || isOptionBlocked(option.value, status, isFull)}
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
  isPending,
  message,
}: {
  isFull: boolean
  isPending: boolean
  message: string | null
}) {
  return (
    <>
      {isFull && (
        <p className="text-xs text-muted-foreground">
          {EVENT_MESSAGES.RESPONSE_FULL_NOTICE}
        </p>
      )}
      {isPending && (
        <p role="status" className="text-xs text-muted-foreground">
          {EVENT_MESSAGES.RESPONSE_SAVING}
        </p>
      )}
      {message && (
        <p role="alert" className="text-sm text-red-500">
          {message}
        </p>
      )}
    </>
  )
}

// 참석 응답 버튼. 선택하면 바로 저장한다.
export function ResponseControl({
  eventId,
  initialStatus,
  isCancelled,
  isFull,
  isLoggedIn,
}: ResponseControlProps) {
  const { message, isPending, choose } = useResponse(eventId)

  if (!isLoggedIn)
    return <ResponseNotice message={EVENT_MESSAGES.RESPONSE_LOGIN_REQUIRED} />
  if (isCancelled)
    return <ResponseNotice message={EVENT_MESSAGES.RESPONSE_CANCELLED} />

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold">{EVENT_MESSAGES.RESPONSE_TITLE}</h2>
      <ResponseButtons
        status={initialStatus}
        isFull={isFull}
        isPending={isPending}
        onChoose={choose}
      />
      <ResponseHints isFull={isFull} isPending={isPending} message={message} />
    </section>
  )
}
