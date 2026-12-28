'use client'

import { useState, useTransition } from 'react'

import { joinGroupAction } from '@/app/(main)/(app)/groups/actions'
import { Button } from '@/components/ui/button'
import { INVITE_MESSAGES } from '@/lib/constants/invite-messages'

// 모임 초대 화면의 가입 버튼. 성공하면 서버가 모임 상세로 이동시키고, 실패할 때만 문구를 보여 준다.
export function GroupJoinButton({ code }: { code: string }) {
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const join = () => {
    setMessage(null)
    startTransition(async () => {
      const result = await joinGroupAction(code)
      setMessage(result.message)
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        className="w-full"
        disabled={isPending}
        onClick={join}
      >
        {isPending ? INVITE_MESSAGES.GROUP_JOINING : INVITE_MESSAGES.GROUP_JOIN}
      </Button>
      {message && (
        <p role="alert" className="text-sm text-red-500">
          {message}
        </p>
      )}
    </div>
  )
}
