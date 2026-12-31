import { describe, expect, it } from 'vitest'
import { isWithinTotal, splitEqually } from '@/lib/settlement/split'

describe('splitEqually', () => {
  it.each([
    { total: 9000, count: 3, perPerson: 3000, hostShare: 0 },
    { total: 10000, count: 3, perPerson: 3333, hostShare: 1 },
    { total: 10000, count: 1, perPerson: 10000, hostShare: 0 },
    { total: 2, count: 3, perPerson: 0, hostShare: 2 },
  ])(
    '$total원을 $count명이 나누면 1인 $perPerson원, 주최자 $hostShare원',
    ({ total, count, perPerson, hostShare }) => {
      expect(splitEqually(total, count)).toEqual({ perPerson, hostShare })
    },
  )

  it.each([0, -1])('대상이 %i명이면 전액이 주최자 부담이다', (count) => {
    expect(splitEqually(10000, count)).toEqual({
      perPerson: 0,
      hostShare: 10000,
    })
  })
})

describe('isWithinTotal', () => {
  it('합계가 총액보다 작거나 같으면 통과한다', () => {
    expect(isWithinTotal(10000, [3000, 3000])).toBe(true)
    expect(isWithinTotal(10000, [5000, 5000])).toBe(true)
    expect(isWithinTotal(10000, [])).toBe(true)
  })

  it('합계가 총액을 1원이라도 넘으면 거부한다', () => {
    expect(isWithinTotal(10000, [5000, 5001])).toBe(false)
  })
})
