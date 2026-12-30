'use client'

import { useState, type ReactNode } from 'react'

import { updateNoticeAction } from '@/app/(main)/(app)/events/notice-actions'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { NoticeForm } from '@/components/event/notice-form'
import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { useDeleteNotice } from '@/lib/hooks/use-delete-notice'

type NoticeOwnerControlsProps = {
  eventId: string
  noticeId: string
  content: string
  children: ReactNode
}

function DeleteDialog({
  deletion,
}: {
  deletion: ReturnType<typeof useDeleteNotice>
}) {
  return (
    <ConfirmDialog
      open={deletion.isConfirmOpen}
      onOpenChange={deletion.setIsConfirmOpen}
      title={EVENT_MESSAGES.NOTICE_DELETE_TITLE}
      description={EVENT_MESSAGES.NOTICE_DELETE_DESCRIPTION}
      confirmLabel={EVENT_MESSAGES.NOTICE_DELETE}
      destructive
      onConfirm={deletion.remove}
    />
  )
}

function NoticeDeleteButton({
  eventId,
  noticeId,
}: {
  eventId: string
  noticeId: string
}) {
  const deletion = useDeleteNotice(eventId, noticeId)
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={deletion.isPending}
        onClick={() => deletion.setIsConfirmOpen(true)}
      >
        {EVENT_MESSAGES.NOTICE_DELETE}
      </Button>
      <DeleteDialog deletion={deletion} />
      {deletion.message && (
        <p role="alert" className="w-full text-sm text-red-500">
          {deletion.message}
        </p>
      )}
    </>
  )
}

function NoticeButtons({
  eventId,
  noticeId,
  onEdit,
}: {
  eventId: string
  noticeId: string
  onEdit: () => void
}) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button type="button" variant="outline" size="sm" onClick={onEdit}>
        {EVENT_MESSAGES.NOTICE_EDIT}
      </Button>
      <NoticeDeleteButton eventId={eventId} noticeId={noticeId} />
    </div>
  )
}

// 주최자에게만 그린다. 수정 중에는 본문 자리에 입력 폼을 보여 준다.
export function NoticeOwnerControls({
  eventId,
  noticeId,
  content,
  children,
}: NoticeOwnerControlsProps) {
  const [isEditing, setIsEditing] = useState(false)
  if (isEditing) {
    return (
      <NoticeForm
        title={EVENT_MESSAGES.NOTICE_EDIT_TITLE}
        submitLabel={EVENT_MESSAGES.NOTICE_EDIT_SUBMIT}
        initialContent={content}
        save={(next) => updateNoticeAction(eventId, noticeId, next)}
        onClose={() => setIsEditing(false)}
      />
    )
  }
  return (
    <>
      {children}
      <NoticeButtons
        eventId={eventId}
        noticeId={noticeId}
        onEdit={() => setIsEditing(true)}
      />
    </>
  )
}
