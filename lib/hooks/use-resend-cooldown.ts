import { useCallback, useEffect, useState } from 'react'

import { RESEND_COOLDOWN_SECONDS } from '@/lib/constants/auth'

const ONE_SECOND_MS = 1000
const COOLDOWN_DONE = 0

// 재전송 대기 시간을 1초씩 줄인다. 0이 되면 다시 누를 수 있다.
export function useResendCooldown() {
  const [remaining, setRemaining] = useState(COOLDOWN_DONE)

  useEffect(() => {
    if (remaining <= COOLDOWN_DONE) return
    const timer = setTimeout(() => setRemaining((s) => s - 1), ONE_SECOND_MS)
    return () => clearTimeout(timer)
  }, [remaining])

  const start = useCallback(() => setRemaining(RESEND_COOLDOWN_SECONDS), [])

  return { remaining, start, isReady: remaining <= COOLDOWN_DONE }
}
