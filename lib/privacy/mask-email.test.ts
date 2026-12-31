import { describe, expect, it } from 'vitest'
import { maskEmail } from '@/lib/privacy/mask-email'

describe('maskEmail', () => {
  it('앞 두 글자와 도메인만 남긴다', () => {
    expect(maskEmail('tester@example.com')).toBe('te***@example.com')
  })

  it('가린 길이가 드러나지 않게 *의 수는 고정이다', () => {
    expect(maskEmail('abc@example.com')).toBe('ab***@example.com')
    expect(maskEmail('abcdefghij@example.com')).toBe('ab***@example.com')
  })

  // DB의 private.mask_email과 같은 규칙이다. 두 글자 이하는 앞부분이 모두 보인다
  it('앞부분이 한 글자면 그 글자가 그대로 보인다', () => {
    expect(maskEmail('a@example.com')).toBe('a***@example.com')
  })

  it.each(['', 'example.com', '@example.com'])(
    '형식이 아닌 "%s"는 전부 가린다',
    (email) => {
      expect(maskEmail(email)).toBe('***')
    },
  )
})
