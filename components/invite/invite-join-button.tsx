'use client'

import { useState, useTransition } from 'react'

import { runAction } from '@/lib/actions/run-action'
import { ACTION_REQUEST_FAILED_MESSAGE } from '@/lib/constants/ui-messages'
import { joinEventAction } from '@/app/(main)/(app)/events/actions'
import { joinGroupAction } from '@/app/(main)/(app)/groups/actions'
import { Button } from '@/components/ui/button'
import { INVITE_KIND, type InviteKind } from '@/lib/constants/invite'
import { INVITE_MESSAGES } from '@/lib/constants/invite-messages'

const JOIN_ACTIONS = {
  [INVITE_KIND.GROUP]: joinGroupAction,
  [INVITE_KIND.EVENT]: joinEventAction,
}

function useJoin(kind: InviteKind, code: string) {
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const join = () => {
    setMessage(null)
    startTransition(async () => {
      const result = await runAction(() => JOIN_ACTIONS[kind](code), {
        message: ACTION_REQUEST_FAILED_MESSAGE,
      })
      setMessage(result.message)
    })
  }

  return { message, isPending, join }
}

// 초대 화면의 참여 버튼. 성공하면 서버가 상세로 이동시키고, 실패할 때만 문구를 보여 준다.
export function InviteJoinButton({
  kind,
  code,
}: {
  kind: InviteKind
  code: string
}) {
  const { message, isPending, join } = useJoin(kind, code)

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        className="w-full"
        disabled={isPending}
        onClick={join}
      >
        {isPending ? INVITE_MESSAGES.JOINING : INVITE_MESSAGES.JOIN}
      </Button>
      {message && (
        <p role="alert" className="text-sm text-red-500">
          {message}
        </p>
      )}
    </div>
  )
}
