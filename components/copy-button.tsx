'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  COPY_FEEDBACK_DURATION_MS,
  COPY_MESSAGES,
} from '@/lib/constants/ui-messages'

const COPY_STATE = {
  IDLE: 'idle',
  COPIED: 'copied',
  FAILED: 'failed',
} as const

type CopyState = (typeof COPY_STATE)[keyof typeof COPY_STATE]

export interface CopyButtonProps {
  text: string
  label?: string
  // 아이콘만 보여 준다. label은 접근 이름으로 남는다
  iconOnly?: boolean
}

function useClipboardCopy(text: string) {
  const [copyState, setCopyState] = useState<CopyState>(COPY_STATE.IDLE)

  useEffect(() => {
    if (copyState !== COPY_STATE.COPIED) return

    const timer = setTimeout(
      () => setCopyState(COPY_STATE.IDLE),
      COPY_FEEDBACK_DURATION_MS,
    )
    return () => clearTimeout(timer)
  }, [copyState])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopyState(COPY_STATE.COPIED)
    } catch (error) {
      // 복사 대상에 계좌번호 등이 담길 수 있어 text는 로그에 남기지 않는다
      console.warn(COPY_MESSAGES.FAILURE_LOG, error)
      setCopyState(COPY_STATE.FAILED)
    }
  }

  return { copyState, copy }
}

function CopyFallback({ text }: { text: string }) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    textareaRef.current?.focus()
    textareaRef.current?.select()
  }, [])

  return (
    <div className="flex w-full flex-col gap-2">
      <p role="alert" className="text-sm text-muted-foreground">
        {COPY_MESSAGES.FALLBACK_GUIDE}
      </p>
      <textarea
        ref={textareaRef}
        readOnly
        value={text}
        aria-label={COPY_MESSAGES.FALLBACK_FIELD_LABEL}
        onFocus={(event) => event.currentTarget.select()}
        className="min-h-24 w-full rounded-md border border-input bg-background p-3 text-base"
      />
    </div>
  )
}

export function CopyButton({
  text,
  label = COPY_MESSAGES.LABEL,
  iconOnly = false,
}: CopyButtonProps) {
  const { copyState, copy } = useClipboardCopy(text)
  const isCopied = copyState === COPY_STATE.COPIED

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        type="button"
        variant="outline"
        size={iconOnly ? 'icon' : 'default'}
        aria-label={iconOnly ? label : undefined}
        onClick={() => void copy()}
      >
        {isCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        <span aria-live="polite" className={iconOnly ? 'sr-only' : undefined}>
          {isCopied ? COPY_MESSAGES.COPIED : label}
        </span>
      </Button>
      {copyState === COPY_STATE.FAILED && <CopyFallback text={text} />}
    </div>
  )
}
