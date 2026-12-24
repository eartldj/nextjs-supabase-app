'use client'

import { Button } from '@/components/ui/button'
import { ERROR_MESSAGE, RETRY_LABEL } from '@/lib/constants/ui-messages'

export interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

export function ErrorState({
  message = ERROR_MESSAGE,
  onRetry,
}: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 p-6">
      <p className="text-center text-sm text-destructive">{message}</p>
      {onRetry && (
        <Button type="button" variant="outline" onClick={onRetry}>
          {RETRY_LABEL}
        </Button>
      )}
    </div>
  )
}
