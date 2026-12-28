'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { useGroupForm, type GroupFormInitial } from '@/lib/hooks/use-group-form'
import type { GroupFormErrors } from '@/lib/validation/group'

const NAME_ID = 'group-name'
const DESCRIPTION_ID = 'group-description'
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
      <Textarea
        id={DESCRIPTION_ID}
        value={value}
        placeholder={GROUP_MESSAGES.NEW_DESCRIPTION_PLACEHOLDER}
        aria-invalid={error !== null}
        onChange={(event) => onChange(event.target.value)}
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

function submitLabel(isEdit: boolean, isPending: boolean): string {
  if (isEdit) {
    return isPending
      ? GROUP_MESSAGES.EDIT_SUBMITTING
      : GROUP_MESSAGES.EDIT_SUBMIT
  }
  return isPending ? GROUP_MESSAGES.NEW_SUBMITTING : GROUP_MESSAGES.NEW_SUBMIT
}

// 모임 만들기·수정 폼. 검증을 통과하면 서버에서 저장하고 모임 상세로 이동한다.
export function GroupForm({ initial }: { initial?: GroupFormInitial }) {
  const form = useGroupForm(initial)
  return (
    <form onSubmit={form.submit} noValidate className="flex flex-col gap-6">
      <GroupFormFields
        errors={form.errors}
        name={form.name}
        description={form.description}
        onNameChange={form.changeName}
        onDescriptionChange={form.changeDescription}
      />
      <FieldError message={form.message} />
      <Button type="submit" size="xl" disabled={form.isPending}>
        {submitLabel(initial !== undefined, form.isPending)}
      </Button>
    </form>
  )
}
