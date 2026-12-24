'use client'

import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SETTINGS_MESSAGES } from '@/lib/constants/settings-messages'
import { validateDisplayName } from '@/lib/validation/display-name'

const DISPLAY_NAME_INPUT_ID = 'display-name'
const DISPLAY_NAME_HELP_ID = 'display-name-help'

type DisplayNameFieldProps = {
  value: string
  error: string | null
  onChange: (value: string) => void
}

function DisplayNameField({ value, error, onChange }: DisplayNameFieldProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={DISPLAY_NAME_INPUT_ID}>
        {SETTINGS_MESSAGES.DISPLAY_NAME_LABEL}
      </Label>
      <Input
        id={DISPLAY_NAME_INPUT_ID}
        value={value}
        aria-invalid={error !== null}
        aria-describedby={DISPLAY_NAME_HELP_ID}
        onChange={(event) => onChange(event.target.value)}
      />
      <p id={DISPLAY_NAME_HELP_ID} className="text-xs text-muted-foreground">
        {SETTINGS_MESSAGES.DISPLAY_NAME_HELP}
      </p>
    </div>
  )
}

function DisplayNameFeedback({
  error,
  isValid,
}: {
  error: string | null
  isValid: boolean
}) {
  if (error) {
    return (
      <p role="alert" className="text-sm text-red-500">
        {error}
      </p>
    )
  }
  if (!isValid) return null
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {SETTINGS_MESSAGES.SAVE_DONE} {SETTINGS_MESSAGES.SAVE_PENDING}
    </p>
  )
}

// 표시 이름 입력 폼. 저장 연결은 Task 026에서 하므로 지금은 검증 결과만 보여 준다.
export function DisplayNameForm({ initialName }: { initialName: string }) {
  const [name, setName] = useState(initialName)
  const [error, setError] = useState<string | null>(null)
  const [isValid, setIsValid] = useState(false)

  const handleChange = (value: string) => {
    setName(value)
    setIsValid(false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const message = validateDisplayName(name)
    setError(message)
    setIsValid(message === null)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
      <DisplayNameField value={name} error={error} onChange={handleChange} />
      <DisplayNameFeedback error={error} isValid={isValid} />
      <Button type="submit" className="w-full">
        {SETTINGS_MESSAGES.SAVE}
      </Button>
    </form>
  )
}
