import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

import { VERIFY_MESSAGES } from '@/lib/constants/auth-messages'
import { useResendCooldown } from '@/lib/hooks/use-resend-cooldown'
import { createEmptyDigits, isOtpComplete } from '@/lib/otp'

type VerifyFeedback = {
  error: string | null
  notice: string | null
}

const NO_FEEDBACK: VerifyFeedback = { error: null, notice: null }

// 칸 값이 바뀌면 이전 오류와 안내를 지운다.
function useOtpDigits(onChanged: () => void) {
  const [digits, setDigits] = useState<string[]>(createEmptyDigits)
  const changeDigits = (next: string[]) => {
    setDigits(next)
    onChanged()
  }
  return { digits, changeDigits }
}

// 가입 코드 화면의 상태와 동작. Task 013 전까지는 더미로 복귀 경로에 바로 이동한다.
export function useVerifyCode(nextPath: string) {
  const router = useRouter()
  const cooldown = useResendCooldown()
  const [feedback, setFeedback] = useState<VerifyFeedback>(NO_FEEDBACK)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { digits, changeDigits } = useOtpDigits(() => setFeedback(NO_FEEDBACK))

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!isOtpComplete(digits)) {
      setFeedback({ error: VERIFY_MESSAGES.INCOMPLETE, notice: null })
      return
    }
    setFeedback(NO_FEEDBACK)
    setIsSubmitting(true)
    router.push(nextPath)
  }

  const resend = () => {
    cooldown.start()
    setFeedback({ error: null, notice: VERIFY_MESSAGES.RESEND_DONE })
  }

  return {
    digits,
    changeDigits,
    feedback,
    isSubmitting,
    cooldownRemaining: cooldown.remaining,
    submit,
    resend,
  }
}
