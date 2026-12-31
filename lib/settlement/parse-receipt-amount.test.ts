import { describe, expect, it } from 'vitest'
import { parseReceiptAmount } from '@/lib/settlement/parse-receipt-amount'

describe('parseReceiptAmount', () => {
  it('합계 줄의 금액이 다른 금액보다 우선한다', () => {
    const text = '받은돈 50,000원\n합계 32,000원\n거스름돈 18,000원'
    expect(parseReceiptAmount(text)).toBe(32000)
  })

  it('키워드 사이의 공백과 영문 소문자도 알아본다', () => {
    expect(parseReceiptAmount('합   계   12,000')).toBe(12000)
    expect(parseReceiptAmount('total 9000')).toBe(9000)
  })

  it('같은 줄에 여러 숫자가 있으면 맨 오른쪽 값을 쓴다', () => {
    expect(parseReceiptAmount('합계 2개 24,000')).toBe(24000)
  })

  it('키워드 줄에 금액이 없으면 다음 줄에서 찾는다', () => {
    expect(parseReceiptAmount('결제금액\r\n15,500')).toBe(15500)
  })

  it('키워드가 없으면 콤마나 원이 붙은 값 중 가장 큰 값을 쓴다', () => {
    expect(parseReceiptAmount('김밥 3,000\n라면 4500원')).toBe(4500)
  })

  it('전화번호와 날짜는 금액으로 보지 않는다', () => {
    expect(parseReceiptAmount('010-0000-0000\n2026-12-31')).toBeNull()
  })

  it('정산 상한까지만 금액으로 본다', () => {
    expect(parseReceiptAmount('합계 10,000,000')).toBe(10_000_000)
    expect(parseReceiptAmount('합계 10,000,001')).toBeNull()
  })

  it.each(['', '영수증', '합계 0'])(
    '금액을 찾지 못하면 null이다: "%s"',
    (text) => {
      expect(parseReceiptAmount(text)).toBeNull()
    },
  )
})
