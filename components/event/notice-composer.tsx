'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { NOTICE_MAX_LENGTH } from '@/lib/constants/limits'
import { useNoticeForm } from '@/lib/hooks/use-notice-form'

const TEXTAREA_CLASS =
  'min-h-24 w-full rounded-md border border-input bg-transparent p-3 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm'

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
      <textarea
        aria-label={EVENT_MESSAGES.NOTICE_CONTENT_LABEL}
        value={content}
        aria-invalid={error !== null}
        onChange={(event) => onChange(event.target.value)}
        className={TEXTAREA_CLASS}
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

function NoticeActions({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex gap-2">
      <Button type="submit" className="flex-1">
        {EVENT_MESSAGES.NOTICE_SUBMIT}
      </Button>
      <Button type="button" variant="outline" onClick={onClose}>
        {EVENT_MESSAGES.NOTICE_CANCEL}
      </Button>
    </div>
  )
}

function NoticeForm({ onClose }: { onClose: () => void }) {
  const form = useNoticeForm()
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
      {form.isValid && (
        <p role="status" className="text-sm text-muted-foreground">
          {EVENT_MESSAGES.NOTICE_PENDING}
        </p>
      )}
      <NoticeActions onClose={onClose} />
    </form>
  )
}

// 주최자용 공지 작성. 닫힌 상태에서는 버튼만 보인다.
export function NoticeComposer() {
  const [isOpen, setIsOpen] = useState(false)
  if (!isOpen) {
    return (
      <Button type="button" variant="outline" onClick={() => setIsOpen(true)}>
        {EVENT_MESSAGES.NOTICE_WRITE}
      </Button>
    )
  }
  return <NoticeForm onClose={() => setIsOpen(false)} />
}
