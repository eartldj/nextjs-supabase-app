'use client'

import { useState, type FormEvent } from 'react'

import {
  hasGroupFormErrors,
  validateGroupForm,
  type GroupFormErrors,
} from '@/lib/validation/group'

const NO_ERRORS: GroupFormErrors = { name: null, description: null }

// 모임 만들기 폼의 입력값, 오류, 제출 상태를 묶는다. 저장은 Task 015에서 연결한다.
export function useGroupForm() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState<GroupFormErrors>(NO_ERRORS)
  const [isValid, setIsValid] = useState(false)

  const changeName = (value: string) => {
    setName(value)
    setIsValid(false)
  }

  const changeDescription = (value: string) => {
    setDescription(value)
    setIsValid(false)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next = validateGroupForm(name, description)
    setErrors(next)
    setIsValid(!hasGroupFormErrors(next))
  }

  return {
    name,
    description,
    errors,
    isValid,
    changeName,
    changeDescription,
    submit,
  }
}
