'use client'

import { X } from 'lucide-react'

import { CopyButton } from '@/components/copy-button'
import { ModalDialog } from '@/components/modal-dialog'
import { Button } from '@/components/ui/button'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { buildInvitePath } from '@/lib/constants/routes'
import { useAbsoluteUrl } from '@/lib/hooks/use-absolute-url'

type GroupShareDialogProps = {
  open: boolean
  onClose: () => void
  groupName: string
  inviteCode: string
}

function CodeField({ code }: { code: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">
        {GROUP_MESSAGES.INVITE_CODE_TITLE}
      </p>
      <p className="rounded-md border bg-muted px-3 py-2 font-mono">{code}</p>
    </div>
  )
}

function LinkField({ code }: { code: string }) {
  const url = useAbsoluteUrl(buildInvitePath(code))
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">
        {GROUP_MESSAGES.INVITE_LINK_TITLE}
      </p>
      <div className="flex items-start gap-2">
        <p className="min-w-0 flex-1 select-all break-all rounded-md border px-3 py-2 font-mono text-sm">
          {url}
        </p>
        <CopyButton text={url} label={GROUP_MESSAGES.INVITE_COPY} iconOnly />
      </div>
    </div>
  )
}

function ShareDescription({ groupName }: { groupName: string }) {
  return (
    <p className="text-sm text-muted-foreground">
      <strong className="text-foreground">{groupName}</strong>
      {GROUP_MESSAGES.SHARE_DESCRIPTION_SUFFIX}
    </p>
  )
}

export function GroupShareDialog({
  open,
  onClose,
  groupName,
  inviteCode,
}: GroupShareDialogProps) {
  return (
    <ModalDialog
      open={open}
      title={GROUP_MESSAGES.SHARE_TITLE}
      closeLabel={GROUP_MESSAGES.SHARE_CLOSE}
      closeContent={<X aria-hidden="true" />}
      onClose={onClose}
    >
      <ShareDescription groupName={groupName} />
      <CodeField code={inviteCode} />
      <LinkField code={inviteCode} />
      <Button
        type="button"
        variant="outline"
        className="self-end"
        onClick={onClose}
      >
        {GROUP_MESSAGES.SHARE_CLOSE}
      </Button>
    </ModalDialog>
  )
}
