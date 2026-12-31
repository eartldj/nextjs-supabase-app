import { describe, expect, it } from 'vitest'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import {
  checkSettlementForm,
  validateSettlementAccount,
  validateSettlementDraft,
  type SettlementAccountInput,
  type SettlementDraft,
} from '@/lib/validation/settlement'

// 실제 계좌가 아닌 가짜 값만 쓴다
const ACCOUNT: SettlementAccountInput = {
  bank: '테스트은행',
  accountNumber: '000-0000-0000',
  holder: '홍길동',
}

function draft(overrides: Partial<SettlementDraft> = {}): SettlementDraft {
  return {
    title: '저녁 식사',
    total: 10000,
    targets: [{ userId: 'user-a', amount: 5000 }],
    ...overrides,
  }
}

function targets(...amounts: number[]): SettlementDraft['targets'] {
  return amounts.map((amount, index) => ({ userId: `user-${index}`, amount }))
}

describe('validateSettlementDraft: 항목 이름', () => {
  it.each(['', '   '])('빈 값 "%s"은 거부한다', (title) => {
    expect(validateSettlementDraft(draft({ title })).title).toBe(
      EVENT_MESSAGES.SETTLEMENT_ITEM_EMPTY,
    )
  })

  it('50자까지 허용하고 51자는 거부한다', () => {
    const atLimit = validateSettlementDraft(draft({ title: '가'.repeat(50) }))
    const over = validateSettlementDraft(draft({ title: '가'.repeat(51) }))
    expect(atLimit.title).toBeUndefined()
    expect(over.title).toBe(EVENT_MESSAGES.SETTLEMENT_TITLE_TOO_LONG)
  })

  it('이모지는 한 글자로 센다', () => {
    const errors = validateSettlementDraft(draft({ title: '🍕'.repeat(50) }))
    expect(errors.title).toBeUndefined()
  })
})

describe('validateSettlementDraft: 총액', () => {
  it.each([1, 10_000_000])('%i원은 허용한다', (total) => {
    const errors = validateSettlementDraft(
      draft({ total, targets: targets(1) }),
    )
    expect(errors).toEqual({})
  })

  it.each([0, -1, 1.5, 10_000_001, Number.NaN])('%s원은 거부한다', (total) => {
    expect(validateSettlementDraft(draft({ total })).total).toBe(
      EVENT_MESSAGES.SETTLEMENT_TOTAL_INVALID,
    )
  })
})

describe('validateSettlementDraft: 대상 금액', () => {
  it('대상이 없으면 거부한다', () => {
    expect(validateSettlementDraft(draft({ targets: [] })).targets).toBe(
      EVENT_MESSAGES.SETTLEMENT_NO_TARGET,
    )
  })

  it.each([0, -1, 1.5, Number.NaN])('1인 금액 %s원은 거부한다', (amount) => {
    const errors = validateSettlementDraft(draft({ targets: targets(amount) }))
    expect(errors.targets).toBe(EVENT_MESSAGES.SETTLEMENT_AMOUNT_INVALID)
  })

  it('합계가 총액과 같으면 허용한다', () => {
    const errors = validateSettlementDraft(
      draft({ targets: targets(5000, 5000) }),
    )
    expect(errors.targets).toBeUndefined()
  })

  it('합계가 총액을 1원 넘으면 거부한다', () => {
    const errors = validateSettlementDraft(
      draft({ targets: targets(5000, 5001) }),
    )
    expect(errors.targets).toBe(EVENT_MESSAGES.SETTLEMENT_OVER_TOTAL)
  })
})

describe('validateSettlementAccount', () => {
  const check = (overrides: Partial<SettlementAccountInput>) =>
    validateSettlementAccount({ ...ACCOUNT, ...overrides })

  it.each(['bank', 'accountNumber', 'holder'] as const)(
    '%s이 공백이면 거부한다',
    (field) => {
      expect(check({ [field]: '  ' })).toBe(
        EVENT_MESSAGES.SETTLEMENT_ACCOUNT_REQUIRED,
      )
    },
  )

  it.each([
    { accountNumber: '0'.repeat(5) },
    { accountNumber: '0'.repeat(30) },
    { bank: '가'.repeat(30) },
    { holder: '가'.repeat(50) },
  ])('상한·하한 값은 허용한다: %o', (overrides) => {
    expect(check(overrides)).toBeNull()
  })

  it.each([
    { accountNumber: '0'.repeat(4) },
    { accountNumber: '0'.repeat(31) },
    { accountNumber: '0000 0000' },
    { accountNumber: '0000a' },
    { bank: '가'.repeat(31) },
    { holder: '가'.repeat(51) },
  ])('범위를 벗어나면 거부한다: %o', (overrides) => {
    expect(check(overrides)).toBe(EVENT_MESSAGES.SETTLEMENT_ACCOUNT_INVALID)
  })
})

describe('checkSettlementForm', () => {
  it('항목과 계좌가 모두 맞아야 저장할 수 있다', () => {
    expect(checkSettlementForm(draft(), ACCOUNT).isValid).toBe(true)
    expect(checkSettlementForm(draft({ total: 0 }), ACCOUNT).isValid).toBe(
      false,
    )
    const noBank = { ...ACCOUNT, bank: '' }
    expect(checkSettlementForm(draft(), noBank).isValid).toBe(false)
  })
})
