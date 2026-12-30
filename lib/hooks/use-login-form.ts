import { useState, type FormEvent } from 'react'

import { joinAfterLoginAction } from '@/app/(main)/(app)/groups/actions'
import {
  AUTH_LOG_MESSAGES,
  LOGIN_MESSAGES,
} from '@/lib/constants/auth-messages'
import { toSafeNextPath } from '@/lib/auth/next-path'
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
      const destination = await resolveAfterLogin(nextPath)
      // 클라이언트 이동은 로그아웃 때의 리다이렉트가 라우터 캐시에 남아 로그인 화면으로
      // 되돌아올 수 있어 전체 새로고침으로 이동한다. 이동 중에는 버튼을 막아 둔다.
      window.location.assign(toSafeNextPath(destination))
    } catch (caught: unknown) {
      console.error(AUTH_LOG_MESSAGES.LOGIN_FAILED, caught)
      setError(toLoginErrorMessage(caught))
      setIsLoading(false)
    }
  }

  return { fields, setField, error, isLoading, submit }
}
