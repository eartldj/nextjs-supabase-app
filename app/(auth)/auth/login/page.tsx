import { Suspense } from 'react'

import { LoadingState } from '@/components/loading-state'
import { LoginForm } from '@/components/login-form'
import { readNextParam } from '@/lib/auth/next-path'
import { LOGIN_MESSAGES } from '@/lib/constants/auth-messages'
import { LOGIN_REASON_OWNER, parseInviteCode } from '@/lib/constants/routes'

type AuthPageProps = {
  searchParams: Promise<{
    next?: string | string[]
    reason?: string | string[]
  }>
}

// 모임 초대에서 온 경우에만 안내를 보여 준다.
function toInviteNotice(
  nextPath: string,
  reason: string | string[] | undefined,
) {
  if (!parseInviteCode(nextPath)) return undefined
  return reason === LOGIN_REASON_OWNER
    ? LOGIN_MESSAGES.INVITE_OWNER_NOTICE
    : LOGIN_MESSAGES.INVITE_JOIN_NOTICE
}

// searchParams는 요청 시점에만 읽히므로 Suspense 안에서 읽는다 (cacheComponents 설정).
async function LoginContent({ searchParams }: AuthPageProps) {
  const { next, reason } = await searchParams
  const nextPath = readNextParam(next)
  return (
    <LoginForm nextPath={nextPath} notice={toInviteNotice(nextPath, reason)} />
  )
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
