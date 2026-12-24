'use client'

import Link from 'next/link'

import {
  AuthField,
  AuthFormError,
  AuthSubmitButton,
} from '@/components/auth-form-parts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  EMAIL_PLACEHOLDER,
  FORGOT_PASSWORD_MESSAGES,
} from '@/lib/constants/auth-messages'
import { AUTH_LOGIN_PATH } from '@/lib/constants/routes'
import { useForgotPasswordForm } from '@/lib/hooks/use-forgot-password-form'
import { cn } from '@/lib/utils'

type ForgotPasswordFormProps = React.ComponentPropsWithoutRef<'div'>

type ForgotState = ReturnType<typeof useForgotPasswordForm>

function SentCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">
          {FORGOT_PASSWORD_MESSAGES.SENT_TITLE}
        </CardTitle>
        <CardDescription>
          {FORGOT_PASSWORD_MESSAGES.SENT_DESCRIPTION}
        </CardDescription>
      </CardHeader>
    </Card>
  )
}

function ForgotFields({ forgot }: { forgot: ForgotState }) {
  return (
    <form onSubmit={forgot.submit}>
      <div className="flex flex-col gap-6">
        <AuthField
          id="email"
          label={FORGOT_PASSWORD_MESSAGES.EMAIL_LABEL}
          type="email"
          autoComplete="email"
          placeholder={EMAIL_PLACEHOLDER}
          value={forgot.email}
          onChange={forgot.setEmail}
        />
        <AuthFormError message={forgot.error} />
        <AuthSubmitButton
          isLoading={forgot.isLoading}
          label={FORGOT_PASSWORD_MESSAGES.SUBMIT}
          loadingLabel={FORGOT_PASSWORD_MESSAGES.SUBMITTING}
        />
      </div>
      <div className="mt-4 text-center text-sm">
        {FORGOT_PASSWORD_MESSAGES.LOGIN_PROMPT}{' '}
        <Link href={AUTH_LOGIN_PATH} className="underline underline-offset-4">
          {FORGOT_PASSWORD_MESSAGES.LOGIN_LINK}
        </Link>
      </div>
    </form>
  )
}

export function ForgotPasswordForm({
  className,
  ...props
}: ForgotPasswordFormProps) {
  const forgot = useForgotPasswordForm()
  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      {forgot.isSent ? (
        <SentCard />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              {FORGOT_PASSWORD_MESSAGES.TITLE}
            </CardTitle>
            <CardDescription>
              {FORGOT_PASSWORD_MESSAGES.DESCRIPTION}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ForgotFields forgot={forgot} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
