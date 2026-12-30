import { useEffect } from 'react'

import { isSuspended } from '@/lib/auth/suspended'
import { AUTH_LOG_MESSAGES } from '@/lib/constants/auth-messages'
import { SUSPENDED_LOGIN_HREF } from '@/lib/constants/routes'
import { createClient } from '@/lib/supabase/client'

// 버튼·링크 누름(Enter 포함)과 폼 제출. 캡처 단계라 화면 코드가 전파를 막아도 받는다
const GUARD_EVENTS = ['click', 'submit'] as const

async function leaveIfSuspended(): Promise<void> {
  const supabase = createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data) return
  if (!(await isSuspended(supabase, data.claims.sub))) return
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) console.error(AUTH_LOG_MESSAGES.SUSPENDED_SIGN_OUT_FAILED, error)
  // 이전 화면의 데이터와 라우터 캐시가 남지 않도록 전체 새로고침으로 이동한다
  window.location.assign(SUSPENDED_LOGIN_HREF)
}

// 화면을 열어 둔 채 정지된 계정을 조작 시점에 내보낸다.
// 조작 자체는 막지 않으며, 그사이의 쓰기는 DB가 거부한다.
export function useSuspendedGuard() {
  useEffect(() => {
    let isChecking = false
    const check = () => {
      if (isChecking) return
      isChecking = true
      void leaveIfSuspended()
        .catch((caught: unknown) =>
          console.error(AUTH_LOG_MESSAGES.STATUS_CHECK_FAILED, caught),
        )
        .finally(() => {
          isChecking = false
        })
    }
    GUARD_EVENTS.forEach((type) => document.addEventListener(type, check, true))
    return () =>
      GUARD_EVENTS.forEach((type) =>
        document.removeEventListener(type, check, true),
      )
  }, [])
}
