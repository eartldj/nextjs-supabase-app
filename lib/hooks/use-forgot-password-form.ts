import { useState, type FormEvent } from 'react'

import {
  AUTH_LOG_MESSAGES,
  FORGOT_PASSWORD_MESSAGES,
} from '@/lib/constants/auth-messages'
import { AUTH_UPDATE_PASSWORD_PATH } from '@/lib/constants/routes'
import { createClient } from '@/lib/supabase/client'
import { resolveBaseOrigin } from '@/lib/url/site-url'

// 비밀번호 재설정 요청. 가입 여부와 관계없이 같은 안내를 보여 준다.
export function useForgotPasswordForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSent, setIsSent] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    try {
      const { error: resetError } =
        await createClient().auth.resetPasswordForEmail(email, {
          redirectTo: `${resolveBaseOrigin(window.location.origin)}${AUTH_UPDATE_PASSWORD_PATH}`,
        })
      if (resetError) throw resetError
      setIsSent(true)
    } catch (caught: unknown) {
      console.error(AUTH_LOG_MESSAGES.FORGOT_PASSWORD_FAILED, caught)
      setError(FORGOT_PASSWORD_MESSAGES.FAILED)
    } finally {
      setIsLoading(false)
    }
  }

  return { email, setEmail, error, isSent, isLoading, submit }
}
