'use client'

import { useState, useTransition, type FormEvent } from 'react'

import { runAction } from '@/lib/actions/run-action'
import { ACTION_REQUEST_FAILED_MESSAGE } from '@/lib/constants/ui-messages'
import { validateNoticeContent } from '@/lib/validation/notice'

type SaveNotice = (content: string) => Promise<{ message: string | null }>

// 공지 작성·수정 폼의 입력값, 오류, 제출 상태를 묶는다. 저장에 성공하면 onSaved를 부른다.
export function useNoticeForm(
  save: SaveNotice,
  onSaved: () => void,
  initialContent = '',
) {
  const [content, setContent] = useState(initialContent)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isPending) return
    const invalid = validateNoticeContent(content)
    setError(invalid)
    if (invalid) return
    startTransition(async () => {
      const result = await runAction(() => save(content), {
        message: ACTION_REQUEST_FAILED_MESSAGE,
      })
      if (result.message) setError(result.message)
      else onSaved()
    })
  }

  return { content, error, isPending, changeContent: setContent, submit }
}
