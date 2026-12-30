import { useState, useTransition, type FormEvent } from 'react'

import {
  updateDisplayNameAction,
  type UpdateDisplayNameResult,
} from '@/app/(main)/(app)/settings/actions'
import { SETTINGS_MESSAGES } from '@/lib/constants/settings-messages'
import { validateDisplayName } from '@/lib/validation/display-name'

async function save(name: string): Promise<UpdateDisplayNameResult> {
  try {
    return await updateDisplayNameAction(name)
  } catch (error) {
    // 네트워크가 끊기면 액션 호출 자체가 실패한다
    console.error(SETTINGS_MESSAGES.SAVE_FAILED, error)
    return { saved: false, message: SETTINGS_MESSAGES.SAVE_FAILED }
  }
}

export function useDisplayNameForm(initialName: string) {
  const [name, setName] = useState(initialName)
  const [result, setResult] = useState<UpdateDisplayNameResult | null>(null)
  const [isPending, startTransition] = useTransition()

  const change = (value: string) => {
    setName(value)
    setResult(null)
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const invalid = validateDisplayName(name)
    if (invalid) {
      setResult({ saved: false, message: invalid })
      return
    }
    startTransition(async () => {
      const next = await save(name)
      setResult(next)
      if (next.saved) setName(name.trim())
    })
  }

  return { name, result, isPending, change, submit }
}
