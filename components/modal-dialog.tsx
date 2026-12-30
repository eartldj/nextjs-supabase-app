'use client'

import { useEffect, useRef, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'

type ModalDialogProps = {
  open: boolean
  title: string
  // 닫기 버튼의 접근 이름과 보이는 내용(글자 또는 아이콘)
  closeLabel: string
  closeContent: ReactNode
  onClose: () => void
  children: ReactNode
}

function DialogHeader({
  title,
  closeLabel,
  closeContent,
  onClose,
}: Omit<ModalDialogProps, 'open' | 'children'>) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-lg font-semibold">{title}</h2>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={closeLabel}
        onClick={onClose}
      >
        {closeContent}
      </Button>
    </div>
  )
}

// 브라우저 기본 dialog를 쓴다. 외부 Radix 패키지를 추가하지 않으려고 직접 연결했다.
export function ModalDialog({ open, children, ...header }: ModalDialogProps) {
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
      onClose={header.onClose}
      aria-label={header.title}
      className="w-[calc(100%-2rem)] max-w-lg rounded-lg border bg-background p-0 text-foreground shadow-lg backdrop:bg-black/50"
    >
      <div className="flex flex-col gap-4 p-6">
        <DialogHeader {...header} />
        {children}
      </div>
    </dialog>
  )
}
