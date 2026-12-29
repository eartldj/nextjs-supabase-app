import {
  SETTLEMENT_ACCOUNT_NUMBER_PATTERN,
  SETTLEMENT_BANK_MAX_LENGTH,
  SETTLEMENT_HOLDER_MAX_LENGTH,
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

export type SettlementAccountInput = {
  bank: string
  accountNumber: string
  holder: string
}

export type SettlementInput = SettlementDraft & SettlementAccountInput

export type SettlementDraftErrors = Partial<
  Record<'title' | 'total' | 'targets', string>
>

function titleError(value: string): string | null {
  const title = value.trim()
  if (title.length === 0) return EVENT_MESSAGES.SETTLEMENT_ITEM_EMPTY
  return [...title].length > SETTLEMENT_TITLE_MAX_LENGTH
    ? EVENT_MESSAGES.SETTLEMENT_TITLE_TOO_LONG
    : null
}

function targetsError({ total, targets }: SettlementDraft): string | null {
  if (targets.length === 0) return EVENT_MESSAGES.SETTLEMENT_NO_TARGET
  if (targets.some((t) => !Number.isInteger(t.amount) || t.amount < 1)) {
    return EVENT_MESSAGES.SETTLEMENT_AMOUNT_INVALID
  }
  const amounts = targets.map((t) => t.amount)
  return isWithinTotal(total, amounts)
    ? null
    : EVENT_MESSAGES.SETTLEMENT_OVER_TOTAL
}

// 정산 검증. 항목 이름, 총액 범위, 대상 1명 이상, 대상 금액과 합계를 확인한다.
export function validateSettlementDraft(
  draft: SettlementDraft,
): SettlementDraftErrors {
  const errors: SettlementDraftErrors = {}
  const title = titleError(draft.title)
  if (title) errors.title = title
  if (
    !Number.isInteger(draft.total) ||
    draft.total <= 0 ||
    draft.total > SETTLEMENT_TOTAL_MAX_AMOUNT
  ) {
    errors.total = EVENT_MESSAGES.SETTLEMENT_TOTAL_INVALID
  }
  const targets = targetsError(draft)
  if (targets) errors.targets = targets
  return errors
}

export function validateSettlementAccount(
  account: SettlementAccountInput,
): string | null {
  const bank = account.bank.trim()
  const number = account.accountNumber.trim()
  const holder = account.holder.trim()
  if (!bank || !number || !holder) {
    return EVENT_MESSAGES.SETTLEMENT_ACCOUNT_REQUIRED
  }
  const valid =
    [...bank].length <= SETTLEMENT_BANK_MAX_LENGTH &&
    [...holder].length <= SETTLEMENT_HOLDER_MAX_LENGTH &&
    SETTLEMENT_ACCOUNT_NUMBER_PATTERN.test(number)
  return valid ? null : EVENT_MESSAGES.SETTLEMENT_ACCOUNT_INVALID
}

export type SettlementFormCheck = {
  errors: SettlementDraftErrors
  accountError: string | null
  isValid: boolean
}

// 화면과 서버가 함께 쓰는 전체 검사
export function checkSettlementForm(
  draft: SettlementDraft,
  account: SettlementAccountInput,
): SettlementFormCheck {
  const errors = validateSettlementDraft(draft)
  const accountError = validateSettlementAccount(account)
  return {
    errors,
    accountError,
    isValid: Object.keys(errors).length === 0 && !accountError,
  }
}
