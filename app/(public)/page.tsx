import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { PAGE_TITLES } from '@/lib/constants/pages'
import { LANDING_MESSAGES } from '@/lib/constants/auth-messages'
import { AUTH_LOGIN_PATH, AUTH_SIGN_UP_PATH } from '@/lib/constants/routes'

export default function Home() {
  return (
    <main className="flex min-h-svh w-full items-center justify-center p-6">
      <div className="flex w-full max-w-sm flex-col gap-6 text-center">
        <h1 className="text-2xl font-semibold">{PAGE_TITLES.LANDING}</h1>
        <p className="text-sm text-muted-foreground">
          {LANDING_MESSAGES.DESCRIPTION}
        </p>
        <div className="flex flex-col gap-3">
          <Button asChild className="w-full">
            <Link href={AUTH_SIGN_UP_PATH}>{LANDING_MESSAGES.SIGN_UP}</Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href={AUTH_LOGIN_PATH}>{LANDING_MESSAGES.LOGIN}</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
