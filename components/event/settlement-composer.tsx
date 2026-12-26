'use client'

import { useState } from 'react'

import { ReceiptAttachSection } from '@/components/event/receipt-attach-section'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { formatWon } from '@/lib/format-money'
import type { SettlementCandidate } from '@/lib/hooks/use-settlement-draft'
import {
  useSettlementForm,
  type SettlementFields,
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

const ACCOUNT_FIELDS: {
  key: keyof SettlementFields
  id: string
  label: string
}[] = [
  {
    key: 'bank',
    id: 'settlement-bank',
    label: EVENT_MESSAGES.SETTLEMENT_BANK_LABEL,
  },
  {
    key: 'accountNumber',
    id: 'settlement-account',
    label: EVENT_MESSAGES.SETTLEMENT_ACCOUNT_LABEL,
  },
  {
    key: 'holder',
    id: 'settlement-holder',
    label: EVENT_MESSAGES.SETTLEMENT_HOLDER_LABEL,
  },
]

function AccountFields({ form }: { form: SettlementFormState }) {
  return (
    <>
      {ACCOUNT_FIELDS.map((field) => (
        <TextField
          key={field.id}
          id={field.id}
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
function TotalField({ form }: { form: SettlementFormState }) {
  const locked = form.receipts.items.length > 0
  return (
    <div className="grid gap-2">
      <Label htmlFor="settlement-total">
        {EVENT_MESSAGES.SETTLEMENT_TOTAL_LABEL}
      </Label>
      <Input
        id="settlement-total"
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

function AmountFields({ form }: { form: SettlementFormState }) {
  return (
    <>
      <TextField
        id="settlement-title"
        label={EVENT_MESSAGES.SETTLEMENT_ITEM_LABEL}
        value={form.fields.title}
        onChange={(value) => form.changeField('title', value)}
      />
      <ErrorText message={form.errors.title} />
      <ReceiptAttachSection receipts={form.receipts} />
      <TotalField form={form} />
    </>
  )
}

function AmountInput({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string
  value: number
  disabled: boolean
  onChange: (value: number) => void
}) {
  return (
    <Input
      type="number"
      min={0}
      aria-label={label}
      disabled={disabled}
      value={disabled ? '' : value}
      onChange={(event) => onChange(Number(event.target.value))}
      className="w-28"
    />
  )
}

function TargetRow({
  form,
  candidate,
}: {
  form: SettlementFormState
  candidate: SettlementCandidate
}) {
  const checked = form.draft.selected.includes(candidate.userId)
  return (
    <li className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={() => form.draft.toggle(candidate.userId)}
        aria-label={candidate.displayName}
        className="size-4"
      />
      <span className="min-w-0 flex-1 truncate text-sm">
        {candidate.displayName}
      </span>
      <AmountInput
        label={`${candidate.displayName} ${EVENT_MESSAGES.SETTLEMENT_MY_AMOUNT}`}
        value={form.draft.amountOf(candidate.userId)}
        disabled={!checked}
        onChange={(value) => form.draft.adjust(candidate.userId, value)}
      />
    </li>
  )
}

function TargetSection({
  candidates,
  form,
}: {
  candidates: SettlementCandidate[]
  form: SettlementFormState
}) {
  return (
    <section className="flex flex-col gap-2">
      <p className="text-sm font-medium">{EVENT_MESSAGES.SETTLEMENT_TARGETS}</p>
      <ul className="flex flex-col gap-2">
        {candidates.map((candidate) => (
          <TargetRow key={candidate.userId} form={form} candidate={candidate} />
        ))}
      </ul>
      <ErrorText message={form.errors.targets} />
      <p className="text-sm text-muted-foreground">
        {EVENT_MESSAGES.SETTLEMENT_HOST_SHARE}{' '}
        {formatWon(Math.max(form.draft.hostShare, 0))}
      </p>
    </section>
  )
}

function SettlementForm({ candidates }: { candidates: SettlementCandidate[] }) {
  const form = useSettlementForm(candidates)
  return (
    <form
      onSubmit={form.submit}
      noValidate
      className="flex flex-col gap-4 rounded-md border p-3"
    >
      <h3 className="text-sm font-semibold">
        {EVENT_MESSAGES.SETTLEMENT_CREATE_TITLE}
      </h3>
      <AmountFields form={form} />
      <AccountFields form={form} />
      <TargetSection candidates={candidates} form={form} />
      {form.isValid && (
        <p role="status" className="text-sm text-muted-foreground">
          {EVENT_MESSAGES.SETTLEMENT_PENDING}
        </p>
      )}
      <Button type="submit" size="xl">
        {EVENT_MESSAGES.SETTLEMENT_SUBMIT}
      </Button>
    </form>
  )
}

// 정산 만들기. 닫힌 상태에서는 버튼만 보인다. 대상은 참석자 기준으로 고르고 금액은 개인별로 조정한다.
export function SettlementComposer({
  candidates,
}: {
  candidates: SettlementCandidate[]
}) {
  const [isOpen, setIsOpen] = useState(false)
  if (!isOpen) {
    return (
      <Button type="button" variant="outline" onClick={() => setIsOpen(true)}>
        {EVENT_MESSAGES.SETTLEMENT_CREATE}
      </Button>
    )
  }
  return <SettlementForm candidates={candidates} />
}
