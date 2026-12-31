import { describe, expect, it, vi } from 'vitest'
import { DB_PAGE_SIZE } from '@/lib/constants/limits'
import { readAllRows } from '@/lib/data/read-all'

// 원본 배열에서 요청한 범위만 돌려주는 가짜 조회
function pagedSource(total: number) {
  const source = Array.from({ length: total }, (_, index) => index)
  return vi.fn(async (from: number, to: number) => ({
    data: source.slice(from, to + 1),
    error: null,
  }))
}

describe('readAllRows', () => {
  it('API 상한(1,000)보다 작은 크기로 나눠 읽는다', () => {
    expect(DB_PAGE_SIZE).toBeLessThan(1000)
  })

  it.each([0, 1, DB_PAGE_SIZE - 1, DB_PAGE_SIZE, DB_PAGE_SIZE + 1, 1201])(
    '%i건을 빠짐없이 순서대로 읽는다',
    async (total) => {
      const { data } = await readAllRows(pagedSource(total))
      expect(data).toHaveLength(total)
      expect(data?.at(-1)).toBe(total === 0 ? undefined : total - 1)
      expect(new Set(data).size).toBe(total)
    },
  )

  it('한 페이지가 다 차지 않으면 더 요청하지 않는다', async () => {
    const fetchPage = pagedSource(DB_PAGE_SIZE + 1)
    await readAllRows(fetchPage)
    expect(fetchPage.mock.calls).toEqual([
      [0, DB_PAGE_SIZE - 1],
      [DB_PAGE_SIZE, DB_PAGE_SIZE * 2 - 1],
    ])
  })

  it('중간 페이지가 실패하면 앞에서 읽은 행도 돌려주지 않는다', async () => {
    const full = Array.from({ length: DB_PAGE_SIZE }, () => 1)
    const fetchPage = async (from: number) =>
      from === 0 ? { data: full, error: null } : { data: null, error: 'failed' }

    await expect(readAllRows(fetchPage)).resolves.toEqual({
      data: null,
      error: 'failed',
    })
  })
})
