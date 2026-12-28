import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

import { joinAfterLoginAction } from '@/app/(main)/(app)/groups/actions'
import {
  AUTH_LOG_MESSAGES,
  LOGIN_MESSAGES,
} from '@/lib/constants/auth-messages'
import { createClient } from '@/lib/supabase/client'

type LoginFields = {
  email: string
  password: string
}

const EMPTY_FIELDS: LoginFields = { email: '', password: '' }

async function requestSignIn({ email, password }: LoginFields) {
  const { error } = await createClient().auth.signInWithPassword({
    email,
    password,
  })
  if (error) throw error
}

// 로그인은 이미 성공했으므로 가입 처리가 실패해도 복귀 경로로 보낸다.
async function resolveAfterLogin(nextPath: string): Promise<string> {
  try {
    return await joinAfterLoginAction(nextPath)
  } catch (caught: unknown) {
    console.error(AUTH_LOG_MESSAGES.AFTER_LOGIN_FAILED, caught)
    return nextPath
  }
}

const EMAIL_NOT_CONFIRMED_CODE = 'email_not_confirmed'

function toLoginErrorMessage(caught: unknown): string {
  const code = (caught as { code?: string } | null)?.code
  return code === EMAIL_NOT_CONFIRMED_CODE
    ? LOGIN_MESSAGES.EMAIL_NOT_CONFIRMED
    : LOGIN_MESSAGES.FAILED
}

// 로그인 폼 상태와 제출 동작. 성공하면 복귀 경로로 이동한다.
export function useLoginForm(nextPath: string) {
  const router = useRouter()
  const [fields, setFields] = useState<LoginFields>(EMPTY_FIELDS)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const setField = (key: keyof LoginFields, value: string) =>
    setFields((prev) => ({ ...prev, [key]: value }))

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    try {
      await requestSignIn(fields)
      router.push(await resolveAfterLogin(nextPath))
      // 헤더의 로그인 상태는 서버 컴포넌트에서 읽으므로 이동 후 다시 가져온다.
      router.refresh()
    } catch (caught: unknown) {
      console.error(AUTH_LOG_MESSAGES.LOGIN_FAILED, caught)
      setError(toLoginErrorMessage(caught))
    } finally {
      setIsLoading(false)
    }
  }

  return { fields, setField, error, isLoading, submit }
}
