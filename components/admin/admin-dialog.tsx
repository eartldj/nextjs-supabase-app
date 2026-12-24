'use client'

import { useEffect, useRef, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'

type AdminDialogProps = {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

function DialogHeader({
  title,
  onClose,
}: {
  title: string
  onClose: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-lg font-semibold">{title}</h2>
      <Button type="button" variant="ghost" size="sm" onClick={onClose}>
        {ADMIN_MESSAGES.CLOSE}
      </Button>
    </div>
  )
}

// 브라우저 기본 dialog를 쓴다. 외부 Radix 패키지를 추가하지 않으려고 직접 연결했다.
export function AdminDialog({
  open,
  title,
  onClose,
  children,
}: AdminDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className="w-[calc(100%-2rem)] max-w-lg rounded-lg border bg-background p-0 shadow-lg backdrop:bg-black/50"
    >
      <div className="flex flex-col gap-4 p-6">
        <DialogHeader title={title} onClose={onClose} />
        {children}
      </div>
    </dialog>
  )
}
