import { afterEach, describe, expect, it, vi } from 'vitest'
import { toSiteOrigin } from '@/lib/url/site-url'

describe('toSiteOrigin', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it.each([
    'https://app.example',
    'https://app.example/',
    'https://app.example/path?q=1',
  ])('%s는 origin만 남긴다', (value) => {
    expect(toSiteOrigin(value)).toBe('https://app.example')
  })

  it.each([undefined, ''])('%s는 빈 값이다', (value) => {
    expect(toSiteOrigin(value)).toBe('')
  })

  it.each(['app.example', '"https://app.example"', 'javascript:alert(1)'])(
    '%s는 무시하고 기록한다',
    (value) => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => {})
      expect(toSiteOrigin(value)).toBe('')
      expect(log).toHaveBeenCalledOnce()
    },
  )
})
