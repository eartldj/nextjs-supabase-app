'use client'

import { useState } from 'react'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { useAbsoluteUrl } from '@/lib/hooks/use-absolute-url'

type InviteLinkSectionProps = {
  path: string
  isOwner: boolean
}

function ReissueControl() {
  const [isOpen, setIsOpen] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
      >
        {GROUP_MESSAGES.INVITE_REISSUE}
      </Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={GROUP_MESSAGES.INVITE_REISSUE_TITLE}
        description={GROUP_MESSAGES.INVITE_REISSUE_DESCRIPTION}
        confirmLabel={GROUP_MESSAGES.INVITE_REISSUE_CONFIRM}
        destructive
        onConfirm={() => setMessage(GROUP_MESSAGES.INVITE_REISSUE_PENDING)}
      />
      {message && (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  )
}

// 초대 링크 복사는 모든 멤버, 재발급은 주최자에게만 보인다.
export function InviteLinkSection({ path, isOwner }: InviteLinkSectionProps) {
  const url = useAbsoluteUrl(path)
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">{GROUP_MESSAGES.INVITE_TITLE}</h2>
      <p className="break-all text-sm text-muted-foreground">{url}</p>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={url} label={GROUP_MESSAGES.INVITE_COPY} />
        {isOwner && <ReissueControl />}
      </div>
      <p className="text-xs text-muted-foreground">
        {GROUP_MESSAGES.INVITE_DESCRIPTION}
      </p>
    </section>
  )
}
