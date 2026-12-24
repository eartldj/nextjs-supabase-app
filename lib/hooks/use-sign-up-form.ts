import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

import {
  AUTH_LOG_MESSAGES,
  SIGN_UP_MESSAGES,
} from '@/lib/constants/auth-messages'
import {
  AUTH_VERIFY_PATH,
  buildAuthHref,
  HOME_PATH,
} from '@/lib/constants/routes'
import { createClient } from '@/lib/supabase/client'

type SignUpFields = {
  email: string
  password: string
  repeatPassword: string
}

const EMPTY_FIELDS: SignUpFields = {
  email: '',
  password: '',
  repeatPassword: '',
}

// 메일 링크 방식의 emailRedirectTo는 Task 013에서 6자리 코드 방식으로 바꾸며 제거한다.
async function requestSignUp({ email, password }: SignUpFields) {
  const { error } = await createClient().auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${window.location.origin}${HOME_PATH}` },
  })
  if (error) throw error
}

// 가입 폼 상태와 제출 동작. 성공하면 가입 코드 화면으로 복귀 경로를 이어서 보낸다.
export function useSignUpForm(nextPath: string) {
  const router = useRouter()
  const [fields, setFields] = useState<SignUpFields>(EMPTY_FIELDS)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const setField = (key: keyof SignUpFields, value: string) =>
    setFields((prev) => ({ ...prev, [key]: value }))

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    if (fields.password !== fields.repeatPassword) {
      setError(SIGN_UP_MESSAGES.PASSWORD_MISMATCH)
      return
    }
    setIsLoading(true)
    try {
      await requestSignUp(fields)
      router.push(buildAuthHref(AUTH_VERIFY_PATH, nextPath))
    } catch (caught: unknown) {
      console.error(AUTH_LOG_MESSAGES.SIGN_UP_FAILED, caught)
      setError(SIGN_UP_MESSAGES.FAILED)
    } finally {
      setIsLoading(false)
    }
  }

  return { fields, setField, error, isLoading, submit }
}
