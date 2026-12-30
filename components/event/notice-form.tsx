'use client'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { NOTICE_MAX_LENGTH } from '@/lib/constants/limits'
import { useNoticeForm } from '@/lib/hooks/use-notice-form'

type NoticeFormProps = {
  title: string
  submitLabel: string
  initialContent?: string
  save: (content: string) => Promise<{ message: string | null }>
  onClose: () => void
}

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

function SavingStatus() {
  return (
    <span role="status" className="sr-only">
      {EVENT_MESSAGES.NOTICE_SAVING}
    </span>
  )
}

function NoticeActions({
  submitLabel,
  isPending,
  onClose,
}: {
  submitLabel: string
  isPending: boolean
  onClose: () => void
}) {
  return (
    <div className="flex gap-2">
      {isPending && <SavingStatus />}
      <Button type="submit" size="xl" className="flex-1" disabled={isPending}>
        {submitLabel}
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

// 공지 작성과 수정이 함께 쓰는 폼. 저장에 성공하면 닫는다.
export function NoticeForm({
  title,
  submitLabel,
  initialContent,
  save,
  onClose,
}: NoticeFormProps) {
  const form = useNoticeForm(save, onClose, initialContent)
  return (
    <form
      onSubmit={form.submit}
      noValidate
      className="flex flex-col gap-3 rounded-md border p-3"
    >
      <h3 className="text-sm font-semibold">{title}</h3>
      <NoticeFields
        content={form.content}
        error={form.error}
        onChange={form.changeContent}
      />
      <NoticeActions
        submitLabel={submitLabel}
        isPending={form.isPending}
        onClose={onClose}
      />
    </form>
  )
}
