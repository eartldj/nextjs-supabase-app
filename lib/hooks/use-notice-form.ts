'use client'

import { useState, type FormEvent } from 'react'

import { validateNoticeContent } from '@/lib/validation/notice'

// 공지 작성 폼의 입력값, 오류, 검증 결과를 묶는다. 저장은 Task 019에서 연결한다.
export function useNoticeForm() {
  const [content, setContent] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isValid, setIsValid] = useState(false)

  const changeContent = (value: string) => {
    setContent(value)
    setIsValid(false)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const message = validateNoticeContent(content)
    setError(message)
    setIsValid(message === null)
  }

  return { content, error, isValid, changeContent, submit }
}
