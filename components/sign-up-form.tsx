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
  SIGN_UP_MESSAGES,
} from '@/lib/constants/auth-messages'
import { AUTH_LOGIN_PATH, buildAuthHref } from '@/lib/constants/routes'
import { useSignUpForm } from '@/lib/hooks/use-sign-up-form'
import { cn } from '@/lib/utils'

type SignUpFormProps = React.ComponentPropsWithoutRef<'div'> & {
  nextPath: string
}

type SignUpState = ReturnType<typeof useSignUpForm>

function SignUpFooter({ nextPath }: { nextPath: string }) {
  return (
    <div className="mt-4 text-center text-sm">
      {SIGN_UP_MESSAGES.LOGIN_PROMPT}{' '}
      <Link
        href={buildAuthHref(AUTH_LOGIN_PATH, nextPath)}
        className="underline underline-offset-4"
      >
        {SIGN_UP_MESSAGES.LOGIN_LINK}
      </Link>
    </div>
  )
}

type SignUpFieldKey = 'displayName' | 'email' | 'password' | 'repeatPassword'

// 입력 칸 순서와 속성. 화면 구조는 이 표를 따라 그린다.
const SIGN_UP_FIELDS: {
  key: SignUpFieldKey
  id: string
  label: string
  type: 'text' | 'email' | 'password'
  autoComplete: string
  placeholder?: string
}[] = [
  {
    key: 'displayName',
    id: 'display-name',
    label: SIGN_UP_MESSAGES.DISPLAY_NAME_LABEL,
    type: 'text',
    autoComplete: 'nickname',
  },
  {
    key: 'email',
    id: 'email',
    label: SIGN_UP_MESSAGES.EMAIL_LABEL,
    type: 'email',
    autoComplete: 'email',
    placeholder: EMAIL_PLACEHOLDER,
  },
  {
    key: 'password',
    id: 'password',
    label: SIGN_UP_MESSAGES.PASSWORD_LABEL,
    type: 'password',
    autoComplete: 'new-password',
  },
  {
    key: 'repeatPassword',
    id: 'repeat-password',
    label: SIGN_UP_MESSAGES.REPEAT_PASSWORD_LABEL,
    type: 'password',
    autoComplete: 'new-password',
  },
]

function SignUpInputs({ signUp }: { signUp: SignUpState }) {
  return (
    <>
      {SIGN_UP_FIELDS.map((field) => (
        <AuthField
          key={field.id}
          id={field.id}
          label={field.label}
          type={field.type}
          autoComplete={field.autoComplete}
          placeholder={field.placeholder}
          value={signUp.fields[field.key]}
          onChange={(value) => signUp.setField(field.key, value)}
        />
      ))}
    </>
  )
}

function SignUpFields({
  signUp,
  nextPath,
}: {
  signUp: SignUpState
  nextPath: string
}) {
  return (
    <form onSubmit={signUp.submit}>
      <div className="flex flex-col gap-6">
        <SignUpInputs signUp={signUp} />
        <AuthFormError message={signUp.error} />
        <AuthSubmitButton
          isLoading={signUp.isLoading}
          label={SIGN_UP_MESSAGES.SUBMIT}
          loadingLabel={SIGN_UP_MESSAGES.SUBMITTING}
        />
      </div>
      <SignUpFooter nextPath={nextPath} />
    </form>
  )
}

export function SignUpForm({ nextPath, className, ...props }: SignUpFormProps) {
  const signUp = useSignUpForm(nextPath)
  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{SIGN_UP_MESSAGES.TITLE}</CardTitle>
          <CardDescription>{SIGN_UP_MESSAGES.DESCRIPTION}</CardDescription>
        </CardHeader>
        <CardContent>
          <SignUpFields signUp={signUp} nextPath={nextPath} />
        </CardContent>
      </Card>
    </div>
  )
}
