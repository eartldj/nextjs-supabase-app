export type Page<T> = {
  visible: T[]
  page: number
  totalPages: number
}

// 항목이 줄어 보던 페이지가 없어지면 마지막 페이지로 옮긴다. 페이지는 1부터 센다
export function paginate<T>(
  items: readonly T[],
  requested: number,
  size: number,
): Page<T> {
  const totalPages = Math.max(Math.ceil(items.length / size), 1)
  const page = Math.min(Math.max(requested, 1), totalPages)
  const start = (page - 1) * size
  return { visible: items.slice(start, start + size), page, totalPages }
}
