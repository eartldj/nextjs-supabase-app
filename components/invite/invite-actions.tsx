import Link from 'next/link'

import { GroupJoinButton } from '@/components/group/group-join-button'
import { Button } from '@/components/ui/button'
import { INVITE_MESSAGES } from '@/lib/constants/invite-messages'
import {
  AUTH_LOGIN_PATH,
  buildAuthHref,
  buildEventPath,
  buildInvitePath,
} from '@/lib/constants/routes'
import type { InvitePreview } from '@/lib/data/repository'

// 비로그인은 로그인 화면으로 보낸다. 로그인 뒤 이 초대 화면으로 돌아오도록 경로를 붙인다.
// 가입은 로그인 화면의 가입 링크가 같은 복귀 경로를 이어받는다.
function LoggedOutJoinLink({ code }: { code: string }) {
  return (
    <Button asChild className="w-full">
      <Link href={buildAuthHref(AUTH_LOGIN_PATH, buildInvitePath(code))}>
        {INVITE_MESSAGES.JOIN}
      </Link>
    </Button>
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
  if (!isLoggedIn) return <LoggedOutJoinLink code={code} />
  if (preview.kind === 'group') return <GroupJoinButton code={code} />
  if (isJoined) return <JoinedNote eventId={preview.eventId} />
  return (
    <Button type="button" className="w-full" onClick={onJoin}>
      {INVITE_MESSAGES.JOIN}
    </Button>
  )
}
