'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { useGroupForm } from '@/lib/hooks/use-group-form'
import type { GroupFormErrors } from '@/lib/validation/group'

const NAME_ID = 'group-name'
const DESCRIPTION_ID = 'group-description'
const TEXTAREA_CLASS =
  'min-h-24 w-full rounded-md border border-input bg-transparent p-3 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm'

function FieldError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="text-sm text-red-500">
      {message}
    </p>
  )
}

function NameField({
  value,
  error,
  onChange,
}: {
  value: string
  error: string | null
  onChange: (value: string) => void
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={NAME_ID}>{GROUP_MESSAGES.NEW_NAME_LABEL}</Label>
      <Input
        id={NAME_ID}
        value={value}
        placeholder={GROUP_MESSAGES.NEW_NAME_PLACEHOLDER}
        aria-invalid={error !== null}
        onChange={(event) => onChange(event.target.value)}
      />
      <FieldError message={error} />
    </div>
  )
}

function DescriptionField({
  value,
  error,
  onChange,
}: {
  value: string
  error: string | null
  onChange: (value: string) => void
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={DESCRIPTION_ID}>
        {GROUP_MESSAGES.NEW_DESCRIPTION_LABEL}
      </Label>
      <textarea
        id={DESCRIPTION_ID}
        value={value}
        placeholder={GROUP_MESSAGES.NEW_DESCRIPTION_PLACEHOLDER}
        aria-invalid={error !== null}
        onChange={(event) => onChange(event.target.value)}
        className={TEXTAREA_CLASS}
      />
      <FieldError message={error} />
    </div>
  )
}

function GroupFormFields({
  errors,
  name,
  description,
  onNameChange,
  onDescriptionChange,
}: {
  errors: GroupFormErrors
  name: string
  description: string
  onNameChange: (value: string) => void
  onDescriptionChange: (value: string) => void
}) {
  return (
    <>
      <NameField value={name} error={errors.name} onChange={onNameChange} />
      <DescriptionField
        value={description}
        error={errors.description}
        onChange={onDescriptionChange}
      />
    </>
  )
}

// 모임 만들기 폼. 저장 연결은 Task 015에서 하므로 지금은 검증까지만 동작한다.
export function GroupForm() {
  const form = useGroupForm()
  return (
    <form onSubmit={form.submit} noValidate className="flex flex-col gap-6">
      <GroupFormFields
        errors={form.errors}
        name={form.name}
        description={form.description}
        onNameChange={form.changeName}
        onDescriptionChange={form.changeDescription}
      />
      {form.isValid && (
        <p role="status" className="text-sm text-muted-foreground">
          {GROUP_MESSAGES.NEW_SAVE_PENDING}
        </p>
      )}
      <Button type="submit" className="w-full">
        {GROUP_MESSAGES.NEW_SUBMIT}
      </Button>
    </form>
  )
}
