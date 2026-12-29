'use client'

import { X } from 'lucide-react'

import { CopyButton } from '@/components/copy-button'
import { ModalDialog } from '@/components/modal-dialog'
import { Button } from '@/components/ui/button'
import { INVITE_SHARE_MESSAGES } from '@/lib/constants/invite-messages'
import { buildInvitePath } from '@/lib/constants/routes'
import { useAbsoluteUrl } from '@/lib/hooks/use-absolute-url'

export type InviteShareDialogProps = {
  open: boolean
  onClose: () => void
  title: string
  // 초대하는 대상 이름 (모임 이름 또는 이벤트 제목)
  name: string
  inviteCode: string
}

function CodeField({ code }: { code: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">
        {INVITE_SHARE_MESSAGES.CODE_TITLE}
      </p>
      <p className="break-all rounded-md border bg-muted px-3 py-2 font-mono">
        {code}
      </p>
    </div>
  )
}

function LinkField({ code }: { code: string }) {
  const url = useAbsoluteUrl(buildInvitePath(code))
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">
        {INVITE_SHARE_MESSAGES.LINK_TITLE}
      </p>
      <div className="flex items-start gap-2">
        <p className="min-w-0 flex-1 select-all break-all rounded-md border px-3 py-2 font-mono text-sm">
          {url}
        </p>
        <CopyButton text={url} label={INVITE_SHARE_MESSAGES.COPY} iconOnly />
      </div>
    </div>
  )
}

function ShareDescription({ name }: { name: string }) {
  return (
    <p className="text-sm text-muted-foreground">
      <strong className="text-foreground">{name}</strong>
      {INVITE_SHARE_MESSAGES.SHARE_DESCRIPTION_SUFFIX}
    </p>
  )
}

export function InviteShareDialog({
  open,
  onClose,
  title,
  name,
  inviteCode,
}: InviteShareDialogProps) {
  return (
    <ModalDialog
      open={open}
      title={title}
      closeLabel={INVITE_SHARE_MESSAGES.CLOSE}
      closeContent={<X aria-hidden="true" />}
      onClose={onClose}
    >
      <ShareDescription name={name} />
      <CodeField code={inviteCode} />
      <LinkField code={inviteCode} />
      <Button
        type="button"
        variant="outline"
        className="self-end"
        onClick={onClose}
      >
        {INVITE_SHARE_MESSAGES.CLOSE}
      </Button>
    </ModalDialog>
  )
}
