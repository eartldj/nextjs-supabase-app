// API의 max rows(기본 1,000)를 넘는 결과는 오류 없이 잘리므로 나눠서 끝까지 읽는다.
// 호출하는 쿼리는 마지막 기준까지 정렬해야 페이지 경계에서 행이 겹치거나 빠지지 않는다.
import { DB_PAGE_SIZE } from '@/lib/constants/limits'

type PageResult<T, E> = { data: T[] | null; error: E | null }

export async function readAllRows<T, E>(
  fetchPage: (from: number, to: number) => PromiseLike<PageResult<T, E>>,
): Promise<PageResult<T, E>> {
  const rows: T[] = []
  for (let from = 0; ; from += DB_PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + DB_PAGE_SIZE - 1)
    // 일부만 돌려주면 없는 것처럼 보이므로 한 페이지라도 실패하면 전체를 실패로 본다
    if (error || !data) return { data: null, error }
    rows.push(...data)
    if (data.length < DB_PAGE_SIZE) return { data: rows, error: null }
  }
}
