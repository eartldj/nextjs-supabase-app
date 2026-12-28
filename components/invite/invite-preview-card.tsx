'use client'

import Link from 'next/link'
import { useState } from 'react'

import { InviteActions } from '@/components/invite/invite-actions'
import { InviteCover } from '@/components/invite/invite-cover'
import { InviteDetails } from '@/components/invite/invite-details'
import { InviteHost } from '@/components/invite/invite-host'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { INVITE_MESSAGES } from '@/lib/constants/invite-messages'
import { LANDING_PATH } from '@/lib/constants/routes'
import type { InvitePreview } from '@/lib/data/repository'

type InvitePreviewCardProps = {
  preview: InvitePreview | null
  code: string
  isLoggedIn: boolean
}

// 링크가 없거나 취소되어 찾을 수 없을 때. 존재 여부를 자세히 알리지 않는다.
function UnavailableCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">
          {INVITE_MESSAGES.UNAVAILABLE_TITLE}
        </CardTitle>
        <CardDescription>
          {INVITE_MESSAGES.UNAVAILABLE_DESCRIPTION}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild variant="outline" className="w-full">
          <Link href={LANDING_PATH}>{INVITE_MESSAGES.GO_LANDING}</Link>
        </Button>
      </CardContent>
    </Card>
  )
}

function InviteHeading({ preview }: { preview: InvitePreview }) {
  const hostName = preview.kind === 'group' ? preview.detail?.hostName : null
  return (
    <header className="flex flex-col gap-2 text-center">
      <h1 className="text-2xl font-bold">
        {INVITE_MESSAGES.TITLE[preview.kind]}
      </h1>
      <p className="break-words text-muted-foreground">
        {hostName
          ? INVITE_MESSAGES.invitedBy(hostName)
          : INVITE_MESSAGES.INVITED}
      </p>
    </header>
  )
}

type InviteCardProps = InvitePreviewCardProps & { preview: InvitePreview }

// 로그인 여부와 상관없이 같은 내용을 보여 준다. 다른 것은 참여하기 버튼의 동작뿐이다.
function InviteCard({ preview, code, isLoggedIn }: InviteCardProps) {
  const [isJoined, setIsJoined] = useState(false)
  const detail = preview.kind === 'group' ? preview.detail : null
  return (
    <Card className="overflow-hidden shadow-md">
      <InviteCover src={detail?.imageUrl ?? null} />
      <CardContent className="flex flex-col gap-5 p-6">
        <InviteDetails preview={preview} />
        {detail && (
          <InviteHost name={detail.hostName} avatarUrl={detail.hostAvatarUrl} />
        )}
        <InviteActions
          preview={preview}
          code={code}
          isLoggedIn={isLoggedIn}
          isJoined={isJoined}
          onJoin={() => setIsJoined(true)}
        />
      </CardContent>
    </Card>
  )
}

export function InvitePreviewCard({
  preview,
  code,
  isLoggedIn,
}: InvitePreviewCardProps) {
  if (!preview) return <UnavailableCard />
  return (
    <div className="flex flex-col gap-6">
      <InviteHeading preview={preview} />
      <InviteCard preview={preview} code={code} isLoggedIn={isLoggedIn} />
    </div>
  )
}
