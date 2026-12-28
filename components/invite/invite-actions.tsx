import Link from 'next/link'

import { GroupJoinButton } from '@/components/group/group-join-button'
import { Button } from '@/components/ui/button'
import { INVITE_MESSAGES } from '@/lib/constants/invite-messages'
import {
  AUTH_LOGIN_PATH,
  AUTH_SIGN_UP_PATH,
  buildAuthHref,
  buildEventPath,
  buildInvitePath,
} from '@/lib/constants/routes'
import type { InvitePreview } from '@/lib/data/repository'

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
export function InviteActions({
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
