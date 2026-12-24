import {
  SETTLEMENT_TITLE_MAX_LENGTH,
  SETTLEMENT_TOTAL_MAX_AMOUNT,
} from '@/lib/constants/limits'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { isWithinTotal } from '@/lib/settlement/split'

export type SettlementTarget = { userId: string; amount: number }

export type SettlementDraft = {
  title: string
  total: number
  targets: SettlementTarget[]
}

export type SettlementDraftErrors = Partial<
  Record<'title' | 'total' | 'targets', string>
>

// 정산 만들기 검증. 항목 이름, 총액 범위, 대상 1명 이상, 대상 합계가 총액 이하인지 확인한다.
export function validateSettlementDraft(
  draft: SettlementDraft,
): SettlementDraftErrors {
  const errors: SettlementDraftErrors = {}
  const title = draft.title.trim()
  if (title.length === 0) errors.title = EVENT_MESSAGES.SETTLEMENT_ITEM_EMPTY
  else if ([...title].length > SETTLEMENT_TITLE_MAX_LENGTH)
    errors.title = EVENT_MESSAGES.SETTLEMENT_TITLE_TOO_LONG
  if (
    !Number.isInteger(draft.total) ||
    draft.total <= 0 ||
    draft.total > SETTLEMENT_TOTAL_MAX_AMOUNT
  ) {
    errors.total = EVENT_MESSAGES.SETTLEMENT_TOTAL_INVALID
  }
  if (draft.targets.length === 0)
    errors.targets = EVENT_MESSAGES.SETTLEMENT_NO_TARGET
  else if (
    !isWithinTotal(
      draft.total,
      draft.targets.map((t) => t.amount),
    )
  ) {
    errors.targets = EVENT_MESSAGES.SETTLEMENT_OVER_TOTAL
  }
  return errors
}

export type SettlementFormCheck = {
  errors: SettlementDraftErrors
  accountError: string | null
  isValid: boolean
}

// 화면 폼 전체 검사. 계좌 세 칸이 비었는지도 함께 본다.
export function checkSettlementForm(
  draft: SettlementDraft,
  account: { bank: string; accountNumber: string; holder: string },
): SettlementFormCheck {
  const errors = validateSettlementDraft(draft)
  const accountMissing = [
    account.bank,
    account.accountNumber,
    account.holder,
  ].some((v) => v.trim() === '')
  return {
    errors,
    accountError: accountMissing
      ? EVENT_MESSAGES.SETTLEMENT_ACCOUNT_REQUIRED
      : null,
    isValid: Object.keys(errors).length === 0 && !accountMissing,
  }
}
