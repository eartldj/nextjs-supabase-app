// 균등 분할 계산. 1인 금액은 원 단위 내림하고, 나머지는 주최자 부담으로 돌린다 (PRD 가정 5).
export type EqualSplit = {
  perPerson: number
  hostShare: number
}

export function splitEqually(total: number, memberCount: number): EqualSplit {
  if (memberCount <= 0) return { perPerson: 0, hostShare: total }
  const perPerson = Math.floor(total / memberCount)
  return { perPerson, hostShare: total - perPerson * memberCount }
}

// 대상자 금액 합계가 총액을 넘지 않는지 확인한다 (PRD 가정 5: 합계는 총액 이하)
export function isWithinTotal(
  total: number,
  amounts: readonly number[],
): boolean {
  const sum = amounts.reduce((acc, amount) => acc + amount, 0)
  return sum <= total
}
