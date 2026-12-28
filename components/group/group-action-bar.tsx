'use client'

import { Share2, SquarePen } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { GroupDeleteControl } from '@/components/group/group-delete-control'
import { GroupShareDialog } from '@/components/group/group-share-dialog'
import { Button } from '@/components/ui/button'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { buildGroupEditPath } from '@/lib/constants/routes'

type GroupActionBarProps = {
  groupId: string
  groupName: string
  // 코드를 읽지 못했으면 null이고 공유 버튼을 숨긴다
  inviteCode: string | null
}

function ShareControl({
  groupName,
  inviteCode,
}: {
  groupName: string
  inviteCode: string
}) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setIsOpen(true)}>
        <Share2 aria-hidden="true" />
        {GROUP_MESSAGES.SHARE}
      </Button>
      <GroupShareDialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        groupName={groupName}
        inviteCode={inviteCode}
      />
    </>
  )
}

// 주최자에게만 보이는 수정·공유·삭제 버튼 줄
export function GroupActionBar({
  groupId,
  groupName,
  inviteCode,
}: GroupActionBarProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline" className="flex-1">
        <Link href={buildGroupEditPath(groupId)}>
          <SquarePen aria-hidden="true" />
          {GROUP_MESSAGES.EDIT}
        </Link>
      </Button>
      {inviteCode && (
        <ShareControl groupName={groupName} inviteCode={inviteCode} />
      )}
      <GroupDeleteControl groupId={groupId} />
    </div>
  )
}
