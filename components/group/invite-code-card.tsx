'use client'

import { useState, useTransition } from 'react'

import { reissueGroupInviteAction } from '@/app/(main)/(app)/groups/actions'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'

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

// 결과 문구가 늦게 채워져도 읽히도록 영역은 항상 둔다
function ReissueStatus({ message }: { message: string | null }) {
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {message}
    </p>
  )
}

// 재발급 결과는 서버가 상세를 다시 불러오면서 새 코드로 반영되고, 여기서는 안내 문구만 보여 준다.
function ReissueControl({ groupId }: { groupId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const { message, isPending, reissue } = useReissue(groupId)

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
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
      <ReissueStatus message={message} />
    </>
  )
}

// 주최자에게만 보이는 초대 코드 카드. 링크는 공유 창에서 확인한다.
export function InviteCodeCard({
  groupId,
  inviteCode,
}: {
  groupId: string
  inviteCode: string
}) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2 p-4">
        <h2 className="text-sm text-muted-foreground">
          {GROUP_MESSAGES.INVITE_CODE_TITLE}
        </h2>
        <p className="rounded-md bg-muted px-3 py-2 font-mono text-lg">
          {inviteCode}
        </p>
        <p className="text-xs text-muted-foreground">
          {GROUP_MESSAGES.INVITE_CODE_DESCRIPTION}
        </p>
        <ReissueControl groupId={groupId} />
      </CardContent>
    </Card>
  )
}
