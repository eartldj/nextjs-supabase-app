// 막대 차트 높이 계산. 최댓값이 0이면 모든 막대는 0%다.
export const PERCENT_MAX = 100

export function barPercent(value: number, max: number): number {
  if (max <= 0) return 0
  return Math.round((value / max) * PERCENT_MAX)
}

export function maxOf(values: readonly number[]): number {
  return values.reduce((acc, value) => Math.max(acc, value), 0)
}
