'use client'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { EMPTY_STATE_MESSAGES } from '@/lib/constants/ui-messages'

export interface EmptyStateProps {
  title?: string
  description?: string
  action?: {
    label: string
    onAction: () => void
  }
}

export function EmptyState({
  title = EMPTY_STATE_MESSAGES.TITLE,
  description = EMPTY_STATE_MESSAGES.DESCRIPTION,
  action,
}: EmptyStateProps) {
  return (
    <Card className="text-center">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {action && (
        <CardFooter className="justify-center">
          <Button type="button" onClick={action.onAction}>
            {action.label}
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
