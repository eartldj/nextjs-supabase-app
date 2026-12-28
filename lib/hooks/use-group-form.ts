'use client'

import { useState, useTransition, type FormEvent } from 'react'

import { createGroupAction } from '@/app/(main)/(app)/groups/actions'
import {
  hasGroupFormErrors,
  validateGroupForm,
  type GroupFormErrors,
} from '@/lib/validation/group'

const NO_ERRORS: GroupFormErrors = { name: null, description: null }

// 모임 만들기 폼의 입력값, 오류, 제출 상태를 묶는다. 저장은 Server Action이 하고 성공하면 상세로 이동한다.
export function useGroupForm() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState<GroupFormErrors>(NO_ERRORS)
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next = validateGroupForm(name, description)
    setErrors(next)
    setMessage(null)
    if (hasGroupFormErrors(next)) return
    startTransition(async () => {
      const result = await createGroupAction(name, description)
      if (result.errors) setErrors(result.errors)
      setMessage(result.message)
    })
  }

  return {
    name,
    description,
    errors,
    message,
    isPending,
    changeName: setName,
    changeDescription: setDescription,
    submit,
  }
}
