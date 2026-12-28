'use client'

import { useState, useTransition } from 'react'

import { reissueGroupInviteAction } from '@/app/(main)/(app)/groups/actions'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { useAbsoluteUrl } from '@/lib/hooks/use-absolute-url'

type InviteLinkSectionProps = {
  groupId: string
  path: string
  isOwner: boolean
}

function useReissue(groupId: string) {
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const reissue = () => {
    setMessage(null)
    startTransition(async () => {
      const result = await reissueGroupInviteAction(groupId)
      setMessage(result.message)
    })
  }

  return { message, isPending, reissue }
}

function ReissueMessage({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {message}
    </p>
  )
}

// 재발급 결과는 서버가 상세를 다시 불러오면서 새 링크로 반영되고, 여기서는 안내 문구만 보여 준다.
function ReissueControl({ groupId }: { groupId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const { message, isPending, reissue } = useReissue(groupId)

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={() => setIsOpen(true)}
      >
        {isPending
          ? GROUP_MESSAGES.INVITE_REISSUING
          : GROUP_MESSAGES.INVITE_REISSUE}
      </Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={GROUP_MESSAGES.INVITE_REISSUE_TITLE}
        description={GROUP_MESSAGES.INVITE_REISSUE_DESCRIPTION}
        confirmLabel={GROUP_MESSAGES.INVITE_REISSUE_CONFIRM}
        destructive
        onConfirm={reissue}
      />
      <ReissueMessage message={message} />
    </div>
  )
}

// 초대 링크 복사와 재발급은 주최자에게만 보인다 (DB도 주최자만 코드를 돌려준다).
export function InviteLinkSection({
  groupId,
  path,
  isOwner,
}: InviteLinkSectionProps) {
  const url = useAbsoluteUrl(path)
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">{GROUP_MESSAGES.INVITE_TITLE}</h2>
      <p className="break-all text-sm text-muted-foreground">{url}</p>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={url} label={GROUP_MESSAGES.INVITE_COPY} />
        {isOwner && <ReissueControl groupId={groupId} />}
      </div>
      <p className="text-xs text-muted-foreground">
        {GROUP_MESSAGES.INVITE_DESCRIPTION}
      </p>
    </section>
  )
}
