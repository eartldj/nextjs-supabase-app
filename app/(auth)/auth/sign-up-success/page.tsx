import Link from 'next/link'
import { Suspense } from 'react'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { SIGN_UP_SENT_MESSAGES } from '@/lib/constants/auth-messages'
import { readNextParam } from '@/lib/auth/next-path'
import { AUTH_LOGIN_PATH, buildAuthHref } from '@/lib/constants/routes'

type PageProps = {
  searchParams: Promise<{ next?: string | string[] }>
}

const LOGIN_LINK_CLASS = 'text-center text-sm underline underline-offset-4'

function LoginLink({ href }: { href: string }) {
  return (
    <Link href={href} className={LOGIN_LINK_CLASS}>
      {SIGN_UP_SENT_MESSAGES.LOGIN_LINK}
    </Link>
  )
}

// 가입 전에 보던 초대로 돌아갈 수 있게 로그인 링크에 복귀 경로를 이어 붙인다
async function ReturningLoginLink({ searchParams }: PageProps) {
  const { next } = await searchParams
  return (
    <LoginLink href={buildAuthHref(AUTH_LOGIN_PATH, readNextParam(next))} />
  )
}

export default function Page({ searchParams }: PageProps) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              {SIGN_UP_SENT_MESSAGES.TITLE}
            </CardTitle>
            <CardDescription>
              {SIGN_UP_SENT_MESSAGES.DESCRIPTION}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              {SIGN_UP_SENT_MESSAGES.BODY}
            </p>
            <Suspense fallback={<LoginLink href={AUTH_LOGIN_PATH} />}>
              <ReturningLoginLink searchParams={searchParams} />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
