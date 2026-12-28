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
  LOGIN_MESSAGES,
} from '@/lib/constants/auth-messages'
import {
  AUTH_FORGOT_PASSWORD_PATH,
  AUTH_SIGN_UP_PATH,
  buildAuthHref,
} from '@/lib/constants/routes'
import { useLoginForm } from '@/lib/hooks/use-login-form'
import { cn } from '@/lib/utils'

type LoginFormProps = React.ComponentPropsWithoutRef<'div'> & {
  nextPath: string
  notice?: string
}

type LoginState = ReturnType<typeof useLoginForm>

function LoginFooter({ nextPath }: { nextPath: string }) {
  return (
    <div className="mt-4 text-center text-sm">
      {LOGIN_MESSAGES.SIGN_UP_PROMPT}{' '}
      <Link
        href={buildAuthHref(AUTH_SIGN_UP_PATH, nextPath)}
        className="underline underline-offset-4"
      >
        {LOGIN_MESSAGES.SIGN_UP_LINK}
      </Link>
    </div>
  )
}

function ForgotPasswordLink() {
  return (
    <Link
      href={AUTH_FORGOT_PASSWORD_PATH}
      className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
    >
      {LOGIN_MESSAGES.FORGOT_PASSWORD}
    </Link>
  )
}

function LoginInputs({ login }: { login: LoginState }) {
  return (
    <>
      <AuthField
        id="email"
        label={LOGIN_MESSAGES.EMAIL_LABEL}
        type="email"
        autoComplete="email"
        placeholder={EMAIL_PLACEHOLDER}
        value={login.fields.email}
        onChange={(value) => login.setField('email', value)}
      />
      <AuthField
        id="password"
        label={LOGIN_MESSAGES.PASSWORD_LABEL}
        type="password"
        autoComplete="current-password"
        value={login.fields.password}
        onChange={(value) => login.setField('password', value)}
        labelAside={<ForgotPasswordLink />}
      />
    </>
  )
}

function LoginFields({
  login,
  nextPath,
}: {
  login: LoginState
  nextPath: string
}) {
  return (
    <form onSubmit={login.submit}>
      <div className="flex flex-col gap-6">
        <LoginInputs login={login} />
        <AuthFormError message={login.error} />
        <AuthSubmitButton
          isLoading={login.isLoading}
          label={LOGIN_MESSAGES.SUBMIT}
          loadingLabel={LOGIN_MESSAGES.SUBMITTING}
        />
      </div>
      <LoginFooter nextPath={nextPath} />
    </form>
  )
}

function LoginHeader({ notice }: { notice?: string }) {
  return (
    <CardHeader>
      <CardTitle className="text-2xl">{LOGIN_MESSAGES.TITLE}</CardTitle>
      <CardDescription>{LOGIN_MESSAGES.DESCRIPTION}</CardDescription>
      {notice && (
        <p role="status" className="rounded-md bg-muted p-3 text-sm">
          {notice}
        </p>
      )}
    </CardHeader>
  )
}

export function LoginForm({
  nextPath,
  notice,
  className,
  ...props
}: LoginFormProps) {
  const login = useLoginForm(nextPath)
  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card>
        <LoginHeader notice={notice} />
        <CardContent>
          <LoginFields login={login} nextPath={nextPath} />
        </CardContent>
      </Card>
    </div>
  )
}
