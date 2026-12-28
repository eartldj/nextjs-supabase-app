'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { useEventForm, type EventFormTarget } from '@/lib/hooks/use-event-form'
import type { EventFormErrors, EventFormInput } from '@/lib/validation/event'

type FieldKey = keyof EventFormInput

type FieldDef = {
  key: FieldKey
  label: string
  type: 'text' | 'datetime-local' | 'number'
  help?: string
  textarea?: boolean
  placeholder?: string
}

const FIELDS: readonly FieldDef[] = [
  { key: 'title', label: EVENT_MESSAGES.FORM_TITLE_LABEL, type: 'text' },
  {
    key: 'startsAt',
    label: EVENT_MESSAGES.FORM_STARTS_AT_LABEL,
    type: 'datetime-local',
  },
  { key: 'location', label: EVENT_MESSAGES.FORM_LOCATION_LABEL, type: 'text' },
  {
    key: 'description',
    label: EVENT_MESSAGES.FORM_DESCRIPTION_LABEL,
    type: 'text',
    textarea: true,
  },
  {
    key: 'capacity',
    label: EVENT_MESSAGES.FORM_CAPACITY_LABEL,
    type: 'number',
    help: EVENT_MESSAGES.FORM_CAPACITY_HELP,
  },
]

type FieldControlProps = {
  field: FieldDef
  value: string
  invalid: boolean
  onChange: (value: string) => void
}

function TextareaControl({
  field,
  value,
  invalid,
  onChange,
}: FieldControlProps) {
  return (
    <Textarea
      id={field.key}
      value={value}
      aria-invalid={invalid}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

function FieldControl(props: FieldControlProps) {
  if (props.field.textarea) return <TextareaControl {...props} />
  const { field, value, invalid, onChange } = props
  return (
    <Input
      id={field.key}
      type={field.type}
      value={value}
      aria-invalid={invalid}
      min={field.type === 'number' ? 1 : undefined}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

function FieldError({ message }: { message: string | undefined }) {
  if (!message) return null
  return (
    <p role="alert" className="text-sm text-red-500">
      {message}
    </p>
  )
}

function EventField({
  field,
  value,
  error,
  onChange,
}: {
  field: FieldDef
  value: string
  error: string | undefined
  onChange: (value: string) => void
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={field.key}>{field.label}</Label>
      <FieldControl
        field={field}
        value={value}
        invalid={error !== undefined}
        onChange={onChange}
      />
      {field.help && (
        <p className="text-xs text-muted-foreground">{field.help}</p>
      )}
      <FieldError message={error} />
    </div>
  )
}

function EventFields({
  values,
  errors,
  onChange,
}: {
  values: EventFormInput
  errors: EventFormErrors
  onChange: (key: FieldKey, value: string) => void
}) {
  return (
    <>
      {FIELDS.map((field) => (
        <EventField
          key={field.key}
          field={field}
          value={values[field.key]}
          error={errors[field.key]}
          onChange={(value) => onChange(field.key, value)}
        />
      ))}
    </>
  )
}

type EventFormProps = {
  initial: EventFormInput
  submitLabel: string
  groupLabel: string
  target: EventFormTarget
  // 취소 버튼 등 폼 하단에 더 둘 요소
  footer?: React.ReactNode
}

// 이벤트 만들기·수정 공통 폼. 모임 이벤트는 모임 이름을 고정으로 보여 준다.
export function EventForm({
  initial,
  submitLabel,
  groupLabel,
  target,
  footer,
}: EventFormProps) {
  const form = useEventForm(initial, target)
  return (
    <form onSubmit={form.submit} noValidate className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">
        {EVENT_MESSAGES.FORM_GROUP_LABEL}: {groupLabel}
      </p>
      <EventFields
        values={form.values}
        errors={form.errors}
        onChange={form.update}
      />
      <FieldError message={form.message ?? undefined} />
      <Button type="submit" size="xl" disabled={form.isPending}>
        {form.isPending ? EVENT_MESSAGES.FORM_SUBMITTING : submitLabel}
      </Button>
      {footer}
    </form>
  )
}
