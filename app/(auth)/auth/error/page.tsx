import Link from 'next/link'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AUTH_ERROR_MESSAGES } from '@/lib/constants/auth-messages'
import { AUTH_LOGIN_PATH } from '@/lib/constants/routes'

// 오류 원인은 URL로 받지 않는다. 고정 안내만 보여 준다.
export default function Page() {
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
            <Link
              href={AUTH_LOGIN_PATH}
              className="text-sm underline underline-offset-4"
            >
              {AUTH_ERROR_MESSAGES.LOGIN_LINK}
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
