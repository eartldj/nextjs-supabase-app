'use client'

import { Trash2 } from 'lucide-react'
import { useState, useTransition } from 'react'

import { runAction } from '@/lib/actions/run-action'
import { ACTION_REQUEST_FAILED_MESSAGE } from '@/lib/constants/ui-messages'
import { deleteGroupAction } from '@/app/(main)/(app)/groups/actions'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'

// 성공하면 서버가 내 홈으로 이동시키고, 실패할 때만 문구가 남는다
function useDeleteGroup(groupId: string) {
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const remove = () => {
    setMessage(null)
    startTransition(async () => {
      const result = await runAction(() => deleteGroupAction(groupId), {
        message: ACTION_REQUEST_FAILED_MESSAGE,
      })
      setMessage(result.message)
    })
  }

  return { message, isPending, remove }
}

function DeleteError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="basis-full text-sm text-red-500">
      {message}
    </p>
  )
}

// 버튼 줄 안에서 쓰므로 감싸는 요소 없이 버튼과 안내를 돌려준다
export function GroupDeleteControl({ groupId }: { groupId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const { message, isPending, remove } = useDeleteGroup(groupId)

  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={isPending}
        onClick={() => setIsOpen(true)}
      >
        <Trash2 aria-hidden="true" />
        {isPending ? GROUP_MESSAGES.DELETING : GROUP_MESSAGES.DELETE}
      </Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={GROUP_MESSAGES.DELETE_TITLE}
        description={GROUP_MESSAGES.DELETE_DESCRIPTION}
        confirmLabel={GROUP_MESSAGES.DELETE_CONFIRM}
        destructive
        onConfirm={remove}
      />
      <DeleteError message={message} />
    </>
  )
}
