'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { formatWon } from '@/lib/format-money'
import type { SettlementCandidate } from '@/lib/hooks/use-settlement-draft'
import type { SettlementFormState } from '@/lib/hooks/use-settlement-form'

// 주최자 금액은 총액에서 대상 합계를 뺀 값이라 직접 고치지 않는다.
function AmountInput({
  form,
  candidate,
  checked,
}: {
  form: SettlementFormState
  candidate: SettlementCandidate
  checked: boolean
}) {
  const { draft } = form
  const value = candidate.isHost
    ? Math.max(draft.hostShare, 0)
    : draft.amountOf(candidate.userId)
  return (
    <Input
      type="number"
      min={1}
      aria-label={`${candidate.displayName} ${EVENT_MESSAGES.SETTLEMENT_MY_AMOUNT}`}
      disabled={!checked}
      readOnly={candidate.isHost}
      value={checked ? value : ''}
      onChange={(event) =>
        draft.adjust(candidate.userId, Number(event.target.value))
      }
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
      <AmountInput form={form} candidate={candidate} checked={checked} />
    </li>
  )
}

// 대상 목록 아래의 오류, 주최자 부담액, 다시 나누기 버튼
function TargetSummary({ form }: { form: SettlementFormState }) {
  return (
    <>
      {form.errors.targets && (
        <p role="alert" className="text-sm text-red-500">
          {form.errors.targets}
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        {EVENT_MESSAGES.SETTLEMENT_HOST_SHARE}{' '}
        {formatWon(Math.max(form.draft.hostShare, 0))}
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={form.draft.resplit}
      >
        {EVENT_MESSAGES.SETTLEMENT_RESPLIT}
      </Button>
    </>
  )
}

export function SettlementTargetSection({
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
      <TargetSummary form={form} />
    </section>
  )
}
