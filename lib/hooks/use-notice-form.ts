'use client'

import { useState, useTransition, type FormEvent } from 'react'

import { createNoticeAction } from '@/app/(main)/(app)/events/notice-actions'
import { validateNoticeContent } from '@/lib/validation/notice'

// 공지 작성 폼의 입력값, 오류, 제출 상태를 묶는다. 저장에 성공하면 onSaved를 부른다.
export function useNoticeForm(eventId: string, onSaved: () => void) {
  const [content, setContent] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isPending) return
    const invalid = validateNoticeContent(content)
    setError(invalid)
    if (invalid) return
    startTransition(async () => {
      const result = await createNoticeAction(eventId, content)
      if (result.message) setError(result.message)
      else onSaved()
    })
  }

  return { content, error, isPending, changeContent: setContent, submit }
}
