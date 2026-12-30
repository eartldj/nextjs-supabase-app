'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SETTINGS_MESSAGES } from '@/lib/constants/settings-messages'
import { useDisplayNameForm } from '@/lib/hooks/use-display-name-form'

const DISPLAY_NAME_INPUT_ID = 'display-name'
const DISPLAY_NAME_HELP_ID = 'display-name-help'

type Result = NonNullable<ReturnType<typeof useDisplayNameForm>['result']>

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

function DisplayNameFeedback({ result }: { result: Result | null }) {
  if (!result) return null
  if (!result.saved) {
    return (
      <p role="alert" className="text-sm text-red-500">
        {result.message}
      </p>
    )
  }
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {result.message}
    </p>
  )
}

export function DisplayNameForm({ initialName }: { initialName: string }) {
  const { name, result, isPending, change, submit } =
    useDisplayNameForm(initialName)
  const error = result && !result.saved ? result.message : null

  return (
    <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
      <DisplayNameField value={name} error={error} onChange={change} />
      <DisplayNameFeedback result={result} />
      <Button type="submit" size="xl" disabled={isPending}>
        {isPending ? SETTINGS_MESSAGES.SAVE_PENDING : SETTINGS_MESSAGES.SAVE}
      </Button>
    </form>
  )
}
