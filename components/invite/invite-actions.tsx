import Link from 'next/link'

import { InviteJoinButton } from '@/components/invite/invite-join-button'
import { Button } from '@/components/ui/button'
import { INVITE_MESSAGES } from '@/lib/constants/invite-messages'
import {
  AUTH_LOGIN_PATH,
  buildAuthHref,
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

type InviteActionsProps = {
  preview: InvitePreview
  code: string
  isLoggedIn: boolean
}

export function InviteActions({
  preview,
  code,
  isLoggedIn,
}: InviteActionsProps) {
  if (!isLoggedIn) return <LoggedOutJoinLink code={code} />
  return <InviteJoinButton kind={preview.kind} code={code} />
}
