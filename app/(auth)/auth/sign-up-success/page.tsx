import Link from 'next/link'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { SIGN_UP_SENT_MESSAGES } from '@/lib/constants/auth-messages'
import { AUTH_LOGIN_PATH } from '@/lib/constants/routes'

export default function Page() {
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
            <Link
              href={AUTH_LOGIN_PATH}
              className="text-center text-sm underline underline-offset-4"
            >
              {SIGN_UP_SENT_MESSAGES.LOGIN_LINK}
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
