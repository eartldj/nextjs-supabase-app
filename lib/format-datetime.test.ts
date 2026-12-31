import { describe, expect, it } from 'vitest'
import {
  formatKoreanDate,
  formatKoreanDateTime,
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from '@/lib/format-datetime'

// 한국 시간으로는 다음 해 1월 1일이 되는 시각
const NEW_YEAR_IN_KOREA = '2026-12-31T15:00:00.000Z'

describe('한국 시간 변환', () => {
  it('실행 환경의 시간대와 무관하게 한국 날짜를 보여 준다', () => {
    expect(formatKoreanDate(NEW_YEAR_IN_KOREA)).toContain('2027년 1월 1일')
    expect(formatKoreanDateTime(NEW_YEAR_IN_KOREA)).toContain('2027년 1월 1일')
  })

  it('입력 칸 값으로 바꿀 때 자정은 00시다', () => {
    expect(toDateTimeLocalValue(NEW_YEAR_IN_KOREA)).toBe('2027-01-01T00:00')
  })

  it('입력 칸 값은 한국 시간으로 해석한다', () => {
    expect(fromDateTimeLocalValue('2027-01-01T00:00')).toBe(NEW_YEAR_IN_KOREA)
  })

  it('윤년의 2월 29일은 허용한다', () => {
    expect(fromDateTimeLocalValue('2028-02-29T10:00')).not.toBeNull()
  })

  it.each([
    '',
    '2027-01-01',
    '2027-01-01 10:00',
    '2027-01-01T10:00:00',
    '2027-02-29T10:00',
    '2027-02-30T10:00',
    '2027-13-01T10:00',
    '2027-01-01T24:00',
    '2027-01-01T10:60',
  ])('형식이 다르거나 없는 일시 "%s"는 null이다', (value) => {
    expect(fromDateTimeLocalValue(value)).toBeNull()
  })
})
