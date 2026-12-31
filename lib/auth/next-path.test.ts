import { describe, expect, it } from 'vitest'
import { readNextParam, toSafeNextPath } from '@/lib/auth/next-path'
import { HOME_PATH } from '@/lib/constants/routes'

describe('toSafeNextPath', () => {
  it.each([
    '/',
    '/events/1',
    '/events/1?tab=settlement#top',
    // 인코딩된 슬래시는 경로 문자일 뿐이라 같은 사이트에 남는다
    '/%2F%2Fevil.example',
  ])('내부 경로 %s는 그대로 둔다', (path) => {
    expect(toSafeNextPath(path)).toBe(path)
  })

  it.each([null, undefined, ''])('값이 %s이면 내 홈으로 보낸다', (value) => {
    expect(toSafeNextPath(value)).toBe(HOME_PATH)
  })

  it.each([
    'events/1',
    'https://evil.example',
    'javascript:alert(1)',
    ' /events',
    '//evil.example',
    '/\\evil.example',
    '\\\\evil.example',
    '/\t/evil.example',
    '/\n/evil.example',
    '/\r/evil.example',
    '/events\u0000',
    // origin은 같아서 문자 검사만 걸러 낼 수 있다
    '/events\\1',
  ])('위험하거나 내부 경로가 아닌 %j는 거부한다', (value) => {
    expect(toSafeNextPath(value)).toBe(HOME_PATH)
  })
})

describe('readNextParam', () => {
  it('같은 이름이 여러 번 오면 첫 값만 검사해서 쓴다', () => {
    expect(readNextParam(['/events/1', '//evil.example'])).toBe('/events/1')
    expect(readNextParam(['//evil.example', '/events/1'])).toBe(HOME_PATH)
  })

  it('값이 없으면 내 홈이다', () => {
    expect(readNextParam(undefined)).toBe(HOME_PATH)
    expect(readNextParam([])).toBe(HOME_PATH)
  })
})
