'use client'

import Link from 'next/link'
import { useState } from 'react'

import { GroupJoinButton } from '@/components/group/group-join-button'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { InvitePreview } from '@/lib/data/repository'
import { INVITE_MESSAGES } from '@/lib/constants/invite-messages'
import { PAGE_TITLES } from '@/lib/constants/pages'
import {
  AUTH_LOGIN_PATH,
  AUTH_SIGN_UP_PATH,
  buildAuthHref,
  buildEventPath,
  buildInvitePath,
  LANDING_PATH,
} from '@/lib/constants/routes'
import { formatKoreanDateTime } from '@/lib/format-datetime'

type InvitePreviewCardProps = {
  preview: InvitePreview | null
  code: string
  isLoggedIn: boolean
}

type EventPreview = Extract<InvitePreview, { kind: 'event' }>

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

function EventSummary({ event }: { event: EventPreview }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-lg font-semibold">{event.title}</p>
      <p className="text-sm text-muted-foreground">
        {formatKoreanDateTime(event.startsAt)}
      </p>
    </div>
  )
}

// 비로그인에게 보이는 가입·로그인 버튼. 로그인 뒤 이 초대 화면으로 돌아오도록 경로를 붙인다.
function LoggedOutActions({ code }: { code: string }) {
  const returnPath = buildInvitePath(code)
  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-sm text-muted-foreground">
        {INVITE_MESSAGES.LOGGED_OUT_GUIDE}
      </p>
      <Button asChild className="w-full">
        <Link href={buildAuthHref(AUTH_SIGN_UP_PATH, returnPath)}>
          {INVITE_MESSAGES.SIGN_UP}
        </Link>
      </Button>
      <Button asChild variant="outline" className="w-full">
        <Link href={buildAuthHref(AUTH_LOGIN_PATH, returnPath)}>
          {INVITE_MESSAGES.LOGIN}
        </Link>
      </Button>
    </div>
  )
}

// 참여 확인 단계. 실제 참여 저장은 Task 017에서 연결한다.
function JoinedNote({ eventId }: { eventId: string }) {
  return (
    <div className="flex flex-col gap-3 text-center">
      <p className="font-semibold">{INVITE_MESSAGES.JOINED_TITLE}</p>
      <p className="text-sm text-muted-foreground">
        {INVITE_MESSAGES.JOINED_BODY}
      </p>
      <Button asChild className="w-full">
        <Link href={buildEventPath(eventId)}>{INVITE_MESSAGES.VIEW_EVENT}</Link>
      </Button>
    </div>
  )
}

type InviteActionsProps = {
  preview: InvitePreview
  code: string
  isLoggedIn: boolean
  isJoined: boolean
  onJoin: () => void
}

// 모임 초대는 코드로 바로 가입하고, 이벤트 참여 저장은 Task 017에서 연결한다.
function InviteActions({
  preview,
  code,
  isLoggedIn,
  isJoined,
  onJoin,
}: InviteActionsProps) {
  if (!isLoggedIn) return <LoggedOutActions code={code} />
  if (preview.kind === 'group') return <GroupJoinButton code={code} />
  if (isJoined) return <JoinedNote eventId={preview.eventId} />
  return (
    <Button type="button" className="w-full" onClick={onJoin}>
      {INVITE_MESSAGES.JOIN}
    </Button>
  )
}

function InviteBody({ preview }: { preview: InvitePreview }) {
  if (preview.kind === 'event') return <EventSummary event={preview} />
  return (
    <p className="text-sm text-muted-foreground">
      {INVITE_MESSAGES.GROUP_BODY}
    </p>
  )
}

export function InvitePreviewCard({
  preview,
  code,
  isLoggedIn,
}: InvitePreviewCardProps) {
  const [isJoined, setIsJoined] = useState(false)
  if (!preview) return <UnavailableCard />
  const description =
    preview.kind === 'event'
      ? INVITE_MESSAGES.EVENT_DESCRIPTION
      : INVITE_MESSAGES.GROUP_DESCRIPTION
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">{PAGE_TITLES.INVITE_PREVIEW}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <InviteBody preview={preview} />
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
