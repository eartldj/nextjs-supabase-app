import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toStorageImageUrl } from '@/lib/data/image-url'

const BASE_URL = 'https://project.supabase.example'
const PUBLIC_URL = `${BASE_URL}/storage/v1/object/public/avatars/a.png`

describe('toStorageImageUrl', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', BASE_URL)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('저장소 공개 주소는 통과시킨다', () => {
    expect(toStorageImageUrl(PUBLIC_URL)).toBe(PUBLIC_URL)
  })

  it.each([
    null,
    '',
    'not-a-url',
    'https://evil.example/storage/v1/object/public/a.png',
    'https://project.supabase.example.evil.example/storage/v1/object/public/a.png',
    'http://project.supabase.example/storage/v1/object/public/a.png',
    `${BASE_URL}/storage/v1/object/sign/avatars/a.png`,
    `${BASE_URL}/storage/v1/object/public/../../../../auth/v1/user`,
    `${BASE_URL}/storage/v1/object/public/%2e%2e/%2e%2e/a.png`,
    'data:image/png;base64,AAAA',
  ])('%s는 null로 바꾼다', (url) => {
    expect(toStorageImageUrl(url)).toBeNull()
  })

  it('저장소 주소 환경변수가 없으면 모두 거부한다', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '')
    expect(toStorageImageUrl(PUBLIC_URL)).toBeNull()
  })
})
