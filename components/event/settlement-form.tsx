'use client'

import { ReceiptAttachSection } from '@/components/event/receipt-attach-section'
import { SettlementTargetSection } from '@/components/event/settlement-target-section'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import {
  useSettlementForm,
  type SettlementFields,
  type SettlementFormOptions,
  type SettlementFormState,
} from '@/lib/hooks/use-settlement-form'

function ErrorText({ message }: { message: string | null | undefined }) {
  if (!message) return null
  return (
    <p role="alert" className="text-sm text-red-500">
      {message}
    </p>
  )
}

// 수정 폼이 여러 개 열려도 id가 겹치지 않게 정산별 접두사를 붙인다
function TextField({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

const ACCOUNT_FIELDS: { key: keyof SettlementFields; label: string }[] = [
  { key: 'bank', label: EVENT_MESSAGES.SETTLEMENT_BANK_LABEL },
  { key: 'accountNumber', label: EVENT_MESSAGES.SETTLEMENT_ACCOUNT_LABEL },
  { key: 'holder', label: EVENT_MESSAGES.SETTLEMENT_HOLDER_LABEL },
]

type FieldsProps = { form: SettlementFormState; idPrefix: string }

function AccountFields({ form, idPrefix }: FieldsProps) {
  return (
    <>
      {ACCOUNT_FIELDS.map((field) => (
        <TextField
          key={field.key}
          id={`${idPrefix}-${field.key}`}
          label={field.label}
          value={form.fields[field.key]}
          onChange={(value) => form.changeField(field.key, value)}
        />
      ))}
      <ErrorText message={form.accountError} />
    </>
  )
}

// 영수증이 있으면 합계가 자동으로 들어가므로 직접 고칠 수 없다.
function TotalField({ form, idPrefix }: FieldsProps) {
  const locked = form.receipts.items.length > 0
  return (
    <div className="grid gap-2">
      <Label htmlFor={`${idPrefix}-total`}>
        {EVENT_MESSAGES.SETTLEMENT_TOTAL_LABEL}
      </Label>
      <Input
        id={`${idPrefix}-total`}
        type="number"
        min={1}
        readOnly={locked}
        value={form.draft.total || ''}
        onChange={(event) => form.draft.setTotal(Number(event.target.value))}
      />
      {locked && (
        <p className="text-xs text-muted-foreground">
          {EVENT_MESSAGES.RECEIPT_TOTAL_LOCKED}
        </p>
      )}
      <ErrorText message={form.errors.total} />
    </div>
  )
}

function AmountFields({ form, idPrefix }: FieldsProps) {
  return (
    <>
      <TextField
        id={`${idPrefix}-title`}
        label={EVENT_MESSAGES.SETTLEMENT_ITEM_LABEL}
        value={form.fields.title}
        onChange={(value) => form.changeField('title', value)}
      />
      <ErrorText message={form.errors.title} />
      <ReceiptAttachSection receipts={form.receipts} />
      <TotalField form={form} idPrefix={idPrefix} />
    </>
  )
}

function FormActions({
  form,
  onCancel,
}: {
  form: SettlementFormState
  onCancel: () => void
}) {
  return (
    <>
      <ErrorText message={form.saveError} />
      <Button type="submit" size="xl" disabled={form.isSaving}>
        {form.isSaving
          ? EVENT_MESSAGES.SETTLEMENT_SAVING
          : EVENT_MESSAGES.SETTLEMENT_SUBMIT}
      </Button>
      <Button
        type="button"
        variant="ghost"
        disabled={form.isSaving}
        onClick={onCancel}
      >
        {EVENT_MESSAGES.SETTLEMENT_CANCEL}
      </Button>
    </>
  )
}

export function SettlementForm(options: SettlementFormOptions) {
  const form = useSettlementForm(options)
  const { initial, candidates, onDone } = options
  const idPrefix = `settlement-${initial?.settlementId ?? 'new'}`
  return (
    <form
      onSubmit={form.submit}
      noValidate
      className="flex flex-col gap-4 rounded-md border p-3"
    >
      <h3 className="text-sm font-semibold">
        {initial
          ? EVENT_MESSAGES.SETTLEMENT_EDIT_TITLE
          : EVENT_MESSAGES.SETTLEMENT_CREATE_TITLE}
      </h3>
      {initial && (
        <p className="text-xs text-muted-foreground">
          {EVENT_MESSAGES.SETTLEMENT_EDIT_NOTICE}
        </p>
      )}
      <AmountFields form={form} idPrefix={idPrefix} />
      <AccountFields form={form} idPrefix={idPrefix} />
      <SettlementTargetSection candidates={candidates} form={form} />
      <FormActions form={form} onCancel={onDone} />
    </form>
  )
}
