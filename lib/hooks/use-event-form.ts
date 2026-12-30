'use client'

import { useState, useTransition, type FormEvent } from 'react'

import { runAction } from '@/lib/actions/run-action'
import { ACTION_REQUEST_FAILED_MESSAGE } from '@/lib/constants/ui-messages'
import {
  createEventAction,
  updateEventAction,
} from '@/app/(main)/(app)/events/actions'
import {
  validateEventForm,
  type EventFormErrors,
  type EventFormInput,
} from '@/lib/validation/event'

export type EventFormTarget =
  { mode: 'create'; groupId: string | null } | { mode: 'edit'; eventId: string }

function saveEvent(target: EventFormTarget, values: EventFormInput) {
  return runAction<Awaited<ReturnType<typeof createEventAction>>>(
    async () =>
      target.mode === 'edit'
        ? updateEventAction(target.eventId, values)
        : createEventAction(target.groupId, values),
    { errors: null, message: ACTION_REQUEST_FAILED_MESSAGE },
  )
}

// 이벤트 만들기·수정 폼의 입력값, 오류, 제출 상태를 묶는다. 성공하면 서버가 상세로 이동시킨다.
export function useEventForm(initial: EventFormInput, target: EventFormTarget) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<EventFormErrors>({})
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const update = (key: keyof EventFormInput, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next = validateEventForm(values)
    setErrors(next)
    setMessage(null)
    if (Object.keys(next).length > 0) return
    startTransition(async () => {
      const result = await saveEvent(target, values)
      if (result.errors) setErrors(result.errors)
      setMessage(result.message)
    })
  }

  return { values, errors, message, isPending, update, submit }
}
