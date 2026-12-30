'use client'

import { useState, useTransition } from 'react'

import { runAction } from '@/lib/actions/run-action'
import { ACTION_REQUEST_FAILED_MESSAGE } from '@/lib/constants/ui-messages'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { INVITE_SHARE_MESSAGES } from '@/lib/constants/invite-messages'

// 대상 id를 bind한 Server Action을 받는다. 권한은 DB 함수가 판단한다
type ReissueAction = () => Promise<{ message: string | null }>

type ReissueProps = {
  reissueAction: ReissueAction
  // 누가 유지되는지가 모임과 이벤트에서 달라 호출하는 쪽이 정한다
  reissueDescription: string
}

function useReissue(reissueAction: ReissueAction) {
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const reissue = () => {
    setMessage(null)
    startTransition(async () => {
      const result = await runAction(() => reissueAction(), {
        message: ACTION_REQUEST_FAILED_MESSAGE,
      })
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

function ReissueButton({
  isPending,
  onClick,
}: {
  isPending: boolean
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="self-start"
      disabled={isPending}
      onClick={onClick}
    >
      {isPending
        ? INVITE_SHARE_MESSAGES.REISSUING
        : INVITE_SHARE_MESSAGES.REISSUE}
    </Button>
  )
}

// 재발급 결과는 서버가 상세를 다시 불러오면서 새 코드로 반영되고, 여기서는 안내 문구만 보여 준다.
function ReissueControl({ reissueAction, reissueDescription }: ReissueProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { message, isPending, reissue } = useReissue(reissueAction)

  return (
    <>
      <ReissueButton isPending={isPending} onClick={() => setIsOpen(true)} />
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={INVITE_SHARE_MESSAGES.REISSUE_TITLE}
        description={reissueDescription}
        confirmLabel={INVITE_SHARE_MESSAGES.REISSUE_CONFIRM}
        destructive
        onConfirm={reissue}
      />
      <ReissueStatus message={message} />
    </>
  )
}

// 주최자에게만 보이는 초대 코드 카드. 링크는 공유 창에서 확인한다.
export function InviteCodeCard({
  inviteCode,
  ...reissue
}: ReissueProps & { inviteCode: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2 p-4">
        <h2 className="text-sm text-muted-foreground">
          {INVITE_SHARE_MESSAGES.CODE_TITLE}
        </h2>
        <p className="break-all rounded-md bg-muted px-3 py-2 font-mono text-lg">
          {inviteCode}
        </p>
        <p className="text-xs text-muted-foreground">
          {INVITE_SHARE_MESSAGES.CODE_DESCRIPTION}
        </p>
        <ReissueControl {...reissue} />
      </CardContent>
    </Card>
  )
}
