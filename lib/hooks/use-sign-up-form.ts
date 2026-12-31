import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

import {
  AUTH_LOG_MESSAGES,
  SIGN_UP_MESSAGES,
} from '@/lib/constants/auth-messages'
import {
  AUTH_CONFIRM_PATH,
  AUTH_SIGN_UP_SUCCESS_PATH,
  buildAuthHref,
} from '@/lib/constants/routes'
import { createClient } from '@/lib/supabase/client'
import { resolveBaseOrigin } from '@/lib/url/site-url'
import { validateDisplayName } from '@/lib/validation/display-name'

type SignUpFields = {
  displayName: string
  email: string
  password: string
  repeatPassword: string
}

const EMPTY_FIELDS: SignUpFields = {
  displayName: '',
  email: '',
  password: '',
  repeatPassword: '',
}

// 메일 링크를 누르면 확인 경로에서 세션을 만든 뒤 nextPath로 보낸다.
// display_name은 가입 트리거가 프로필의 full_name에 저장한다.
async function requestSignUp(
  { displayName, email, password }: SignUpFields,
  nextPath: string,
) {
  const redirectTo = new URL(
    AUTH_CONFIRM_PATH,
    resolveBaseOrigin(window.location.origin),
  )
  redirectTo.searchParams.set('next', nextPath)
  const { error } = await createClient().auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: redirectTo.toString(),
      data: { display_name: displayName.trim() },
    },
  })
  if (error) throw error
}

function validateFields(fields: SignUpFields): string | null {
  const nameError = validateDisplayName(fields.displayName)
  if (nameError) return nameError
  if (fields.password !== fields.repeatPassword) {
    return SIGN_UP_MESSAGES.PASSWORD_MISMATCH
  }
  return null
}

// 가입 폼 상태와 제출 동작. 성공하면 메일 확인 안내 화면으로 이동한다.
export function useSignUpForm(nextPath: string) {
  const router = useRouter()
  const [fields, setFields] = useState<SignUpFields>(EMPTY_FIELDS)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const setField = (key: keyof SignUpFields, value: string) =>
    setFields((prev) => ({ ...prev, [key]: value }))

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const invalid = validateFields(fields)
    setError(invalid)
    if (invalid) return
    setIsLoading(true)
    try {
      await requestSignUp(fields, nextPath)
      router.push(buildAuthHref(AUTH_SIGN_UP_SUCCESS_PATH, nextPath))
    } catch (caught: unknown) {
      console.error(AUTH_LOG_MESSAGES.SIGN_UP_FAILED, caught)
      setError(SIGN_UP_MESSAGES.FAILED)
    } finally {
      setIsLoading(false)
    }
  }

  return { fields, setField, error, isLoading, submit }
}
