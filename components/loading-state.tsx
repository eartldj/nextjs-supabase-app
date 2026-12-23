import { Loader2 } from 'lucide-react'

import { LOADING_MESSAGE } from '@/lib/constants/ui-messages'

export interface LoadingStateProps {
  message?: string
}

export function LoadingState({ message = LOADING_MESSAGE }: LoadingStateProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 p-6 text-sm text-muted-foreground"
    >
      <Loader2 aria-hidden="true" className="size-6 animate-spin" />
      <p>{message}</p>
    </div>
  )
}
