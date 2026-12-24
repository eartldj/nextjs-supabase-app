'use client'

import { useState, type FormEvent } from 'react'

import {
  validateEventForm,
  type EventFormErrors,
  type EventFormInput,
} from '@/lib/validation/event'

// 이벤트 만들기·수정 폼의 입력값과 오류를 묶는다. 저장 연결은 Task 016에서 한다.
export function useEventForm(initial: EventFormInput) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<EventFormErrors>({})
  const [isValid, setIsValid] = useState(false)

  const update = (key: keyof EventFormInput, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setIsValid(false)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next = validateEventForm(values)
    setErrors(next)
    setIsValid(Object.keys(next).length === 0)
  }

  return { values, errors, isValid, update, submit }
}
