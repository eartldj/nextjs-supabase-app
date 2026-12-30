import { Suspense } from 'react'

import { LoadingState } from '@/components/loading-state'
import { LoginForm } from '@/components/login-form'
import { readNextParam } from '@/lib/auth/next-path'
import { LOGIN_MESSAGES } from '@/lib/constants/auth-messages'
import { INVITE_KIND } from '@/lib/constants/invite'
import {
  LOGIN_REASON_OWNER,
  LOGIN_REASON_SUSPENDED,
  parseInviteCode,
} from '@/lib/constants/routes'
import { fetchInviteKind } from '@/lib/invite/kind'
import { createClient } from '@/lib/supabase/server'

type AuthPageProps = {
  searchParams: Promise<{
    next?: string | string[]
    reason?: string | string[]
  }>
}

// 초대에서 온 경우에만 안내를 보여 준다. 주최자 안내는 모임 초대에만 있다.
async function toInviteNotice(
  nextPath: string,
  reason: string | string[] | undefined,
) {
  const code = parseInviteCode(nextPath)
  if (!code) return undefined
  const kind = await fetchInviteKind(await createClient(), code)
  if (!kind) return undefined
  if (kind === INVITE_KIND.EVENT) {
    return LOGIN_MESSAGES.INVITE_EVENT_NOTICE
  }
  return reason === LOGIN_REASON_OWNER
    ? LOGIN_MESSAGES.INVITE_OWNER_NOTICE
    : LOGIN_MESSAGES.INVITE_JOIN_NOTICE
}

// searchParams는 요청 시점에만 읽히므로 Suspense 안에서 읽는다 (cacheComponents 설정).
async function LoginContent({ searchParams }: AuthPageProps) {
  const { next, reason } = await searchParams
  const nextPath = readNextParam(next)
  // 안내 문구만 바꾸며 권한에는 쓰지 않는다
  const notice =
    reason === LOGIN_REASON_SUSPENDED
      ? LOGIN_MESSAGES.SUSPENDED_NOTICE
      : await toInviteNotice(nextPath, reason)
  return <LoginForm nextPath={nextPath} notice={notice} />
}

export default function Page(props: AuthPageProps) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Suspense fallback={<LoadingState />}>
          <LoginContent searchParams={props.searchParams} />
        </Suspense>
      </div>
    </div>
  )
}
