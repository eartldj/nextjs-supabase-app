'use client'

import Link from 'next/link'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { OtpCodeInput } from '@/components/otp-code-input'
import { ResendCodeButton } from '@/components/resend-code-button'
import { VERIFY_MESSAGES } from '@/lib/constants/auth-messages'
import { AUTH_LOGIN_PATH } from '@/lib/constants/routes'
import { useVerifyCode } from '@/lib/hooks/use-verify-code'

type VerifyCodeFormProps = {
  nextPath: string
}

type VerifyFeedback = ReturnType<typeof useVerifyCode>['feedback']

// 오류가 있으면 오류만 보여 준다. 오류가 없을 때만 안내 문구를 보여 준다.
function VerifyCodeFeedback({ error, notice }: VerifyFeedback) {
  if (error) {
    return (
      <p role="alert" className="text-center text-sm text-red-500">
        {error}
      </p>
    )
  }
  if (notice) {
    return (
      <p role="status" className="text-center text-sm">
        {notice}
      </p>
    )
  }
  return null
}

function VerifyCodeHeader() {
  return (
    <CardHeader>
      <CardTitle className="text-2xl">{VERIFY_MESSAGES.TITLE}</CardTitle>
      <CardDescription>{VERIFY_MESSAGES.DESCRIPTION}</CardDescription>
    </CardHeader>
  )
}

type VerifyCodeActionsProps = {
  isSubmitting: boolean
  cooldownRemaining: number
  onResend: () => void
}

function VerifyCodeActions({
  isSubmitting,
  cooldownRemaining,
  onResend,
}: VerifyCodeActionsProps) {
  return (
    <>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? VERIFY_MESSAGES.SUBMITTING : VERIFY_MESSAGES.SUBMIT}
      </Button>
      <ResendCodeButton remaining={cooldownRemaining} onResend={onResend} />
      <div className="text-center text-sm">
        <Link href={AUTH_LOGIN_PATH} className="underline underline-offset-4">
          {VERIFY_MESSAGES.BACK_TO_LOGIN}
        </Link>
      </div>
    </>
  )
}

export function VerifyCodeForm({ nextPath }: VerifyCodeFormProps) {
  const verify = useVerifyCode(nextPath)
  return (
    <Card>
      <VerifyCodeHeader />
      <CardContent>
        <form onSubmit={verify.submit} className="flex flex-col gap-6">
          <OtpCodeInput
            digits={verify.digits}
            disabled={verify.isSubmitting}
            onChange={verify.changeDigits}
          />
          <VerifyCodeFeedback {...verify.feedback} />
          <VerifyCodeActions
            isSubmitting={verify.isSubmitting}
            cooldownRemaining={verify.cooldownRemaining}
            onResend={verify.resend}
          />
        </form>
      </CardContent>
    </Card>
  )
}
