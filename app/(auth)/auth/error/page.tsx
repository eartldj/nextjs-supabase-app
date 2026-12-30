import Link from 'next/link'
import { Suspense } from 'react'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AUTH_ERROR_MESSAGES } from '@/lib/constants/auth-messages'
import { readNextParam } from '@/lib/auth/next-path'
import { AUTH_LOGIN_PATH, buildAuthHref } from '@/lib/constants/routes'

// 오류 원인은 URL로 받지 않는다. 고정 안내만 보여 준다.
type PageProps = {
  searchParams: Promise<{ next?: string | string[] }>
}

function LoginLink({ href }: { href: string }) {
  return (
    <Link href={href} className="text-sm underline underline-offset-4">
      {AUTH_ERROR_MESSAGES.LOGIN_LINK}
    </Link>
  )
}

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
              {AUTH_ERROR_MESSAGES.TITLE}
            </CardTitle>
            <CardDescription>{AUTH_ERROR_MESSAGES.DESCRIPTION}</CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<LoginLink href={AUTH_LOGIN_PATH} />}>
              <ReturningLoginLink searchParams={searchParams} />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
