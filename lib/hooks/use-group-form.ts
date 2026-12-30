'use client'

import { useState, useTransition, type FormEvent } from 'react'

import { runAction } from '@/lib/actions/run-action'
import { ACTION_REQUEST_FAILED_MESSAGE } from '@/lib/constants/ui-messages'
import {
  createGroupAction,
  updateGroupAction,
} from '@/app/(main)/(app)/groups/actions'
import {
  hasGroupFormErrors,
  validateGroupForm,
  type GroupFormErrors,
} from '@/lib/validation/group'

const NO_ERRORS: GroupFormErrors = { name: null, description: null }

// 수정 모드면 groupId와 현재 값이 있다
export type GroupFormInitial = {
  groupId: string
  name: string
  description: string
}

function saveGroup(
  initial: GroupFormInitial | undefined,
  name: string,
  description: string,
) {
  return runAction<Awaited<ReturnType<typeof createGroupAction>>>(
    async () =>
      initial
        ? updateGroupAction(initial.groupId, name, description)
        : createGroupAction(name, description),
    { errors: null, message: ACTION_REQUEST_FAILED_MESSAGE },
  )
}

// 모임 만들기·수정 폼의 입력값, 오류, 제출 상태를 묶는다. 저장은 Server Action이 하고 성공하면 상세로 이동한다.
export function useGroupForm(initial?: GroupFormInitial) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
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
      const result = await saveGroup(initial, name, description)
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
