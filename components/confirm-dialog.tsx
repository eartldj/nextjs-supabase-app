'use client'

import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog'

import { Button } from '@/components/ui/button'
import { CONFIRM_DIALOG_MESSAGES } from '@/lib/constants/ui-messages'

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  onConfirm: () => void
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
}

// 되돌리기 어려운 동작(좌석 해제, 취소 등)을 실수로 넘기지 않도록
// 바깥 클릭으로는 닫히지 않는 alert-dialog를 사용한다.
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  confirmLabel = CONFIRM_DIALOG_MESSAGES.CONFIRM,
  cancelLabel = CONFIRM_DIALOG_MESSAGES.CANCEL,
  destructive = false,
}: ConfirmDialogProps) {
  return (
    <AlertDialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <AlertDialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 shadow-lg">
          <ConfirmDialogText title={title} description={description} />
          <ConfirmDialogActions
            confirmLabel={confirmLabel}
            cancelLabel={cancelLabel}
            destructive={destructive}
            onConfirm={onConfirm}
          />
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  )
}

interface ConfirmDialogTextProps {
  title: string
  description: string
}

function ConfirmDialogText({ title, description }: ConfirmDialogTextProps) {
  return (
    <div className="space-y-2">
      <AlertDialogPrimitive.Title className="text-lg font-semibold">
        {title}
      </AlertDialogPrimitive.Title>
      <AlertDialogPrimitive.Description className="text-sm text-muted-foreground">
        {description}
      </AlertDialogPrimitive.Description>
    </div>
  )
}

interface ConfirmDialogActionsProps {
  confirmLabel: string
  cancelLabel: string
  destructive: boolean
  onConfirm: () => void
}

// Cancel과 Action은 Radix가 닫힘 상태를 자동으로 처리한다.
function ConfirmDialogActions({
  confirmLabel,
  cancelLabel,
  destructive,
  onConfirm,
}: ConfirmDialogActionsProps) {
  return (
    <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <AlertDialogPrimitive.Cancel asChild>
        <Button type="button" variant="outline">
          {cancelLabel}
        </Button>
      </AlertDialogPrimitive.Cancel>
      <AlertDialogPrimitive.Action asChild>
        <Button
          type="button"
          variant={destructive ? 'destructive' : 'default'}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </AlertDialogPrimitive.Action>
    </div>
  )
}
