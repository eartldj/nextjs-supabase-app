'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { NOTICE_MAX_LENGTH } from '@/lib/constants/limits'
import { useNoticeForm } from '@/lib/hooks/use-notice-form'

function NoticeFields({
  content,
  error,
  onChange,
}: {
  content: string
  error: string | null
  onChange: (value: string) => void
}) {
  return (
    <>
      <Textarea
        aria-label={EVENT_MESSAGES.NOTICE_CONTENT_LABEL}
        value={content}
        aria-invalid={error !== null}
        onChange={(event) => onChange(event.target.value)}
      />
      <p className="text-xs text-muted-foreground">
        {[...content].length} / {NOTICE_MAX_LENGTH}
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
    </>
  )
}

function NoticeActions({
  isPending,
  onClose,
}: {
  isPending: boolean
  onClose: () => void
}) {
  return (
    <div className="flex gap-2">
      {isPending && (
        <span role="status" className="sr-only">
          {EVENT_MESSAGES.NOTICE_SAVING}
        </span>
      )}
      <Button type="submit" size="xl" className="flex-1" disabled={isPending}>
        {EVENT_MESSAGES.NOTICE_SUBMIT}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="xl"
        className="w-auto"
        onClick={onClose}
      >
        {EVENT_MESSAGES.NOTICE_CANCEL}
      </Button>
    </div>
  )
}

function NoticeForm({
  eventId,
  onClose,
}: {
  eventId: string
  onClose: () => void
}) {
  const form = useNoticeForm(eventId, onClose)
  return (
    <form
      onSubmit={form.submit}
      noValidate
      className="flex flex-col gap-3 rounded-md border p-3"
    >
      <h3 className="text-sm font-semibold">
        {EVENT_MESSAGES.NOTICE_WRITE_TITLE}
      </h3>
      <NoticeFields
        content={form.content}
        error={form.error}
        onChange={form.changeContent}
      />
      <NoticeActions isPending={form.isPending} onClose={onClose} />
    </form>
  )
}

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
  return <NoticeForm eventId={eventId} onClose={() => setIsOpen(false)} />
}
