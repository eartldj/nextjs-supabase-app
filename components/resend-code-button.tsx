'use client'

import { Button } from '@/components/ui/button'
import { VERIFY_MESSAGES } from '@/lib/constants/auth-messages'

type ResendCodeButtonProps = {
  remaining: number
  onResend: () => void
}

const COOLDOWN_DONE = 0

// 대기 시간이 남아 있으면 버튼을 막고 남은 초를 보여 준다.
export function ResendCodeButton({
  remaining,
  onResend,
}: ResendCodeButtonProps) {
  const isWaiting = remaining > COOLDOWN_DONE
  return (
    <div className="flex flex-col items-center gap-1">
      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={isWaiting}
        onClick={onResend}
      >
        {VERIFY_MESSAGES.RESEND}
      </Button>
      {isWaiting && (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {VERIFY_MESSAGES.RESEND_WAIT(remaining)}
        </p>
      )}
    </div>
  )
}
