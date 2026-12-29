'use client'

import { Share2 } from 'lucide-react'
import { useState } from 'react'

import {
  InviteShareDialog,
  type InviteShareDialogProps,
} from '@/components/invite/invite-share-dialog'
import { Button } from '@/components/ui/button'
import { INVITE_SHARE_MESSAGES } from '@/lib/constants/invite-messages'

type InviteShareButtonProps = Omit<InviteShareDialogProps, 'open' | 'onClose'>

// 주최자 버튼 줄의 공유 버튼. 누르면 코드와 링크를 보여 준다.
export function InviteShareButton(props: InviteShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setIsOpen(true)}>
        <Share2 aria-hidden="true" />
        {INVITE_SHARE_MESSAGES.SHARE}
      </Button>
      <InviteShareDialog
        {...props}
        open={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  )
}
