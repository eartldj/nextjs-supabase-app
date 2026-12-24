'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { useEventForm } from '@/lib/hooks/use-event-form'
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

const TEXTAREA_CLASS =
  'min-h-24 w-full rounded-md border border-input bg-transparent p-3 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm'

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
    <textarea
      id={field.key}
      value={value}
      aria-invalid={invalid}
      className={TEXTAREA_CLASS}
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
  // 취소 버튼 등 폼 하단에 더 둘 요소
  footer?: React.ReactNode
}

// 이벤트 만들기·수정 공통 폼. 모임 이벤트는 모임 이름을 고정으로 보여 준다.
export function EventForm({
  initial,
  submitLabel,
  groupLabel,
  footer,
}: EventFormProps) {
  const form = useEventForm(initial)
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
      {form.isValid && (
        <p role="status" className="text-sm text-muted-foreground">
          {EVENT_MESSAGES.FORM_SAVE_PENDING}
        </p>
      )}
      <Button type="submit" className="w-full">
        {submitLabel}
      </Button>
      {footer}
    </form>
  )
}
