'use client'

import { useState } from 'react'

import { splitEqually } from '@/lib/settlement/split'

export type SettlementCandidate = { userId: string; displayName: string }

export type SettlementTargetAmount = { userId: string; amount: number }

// 선택된 대상의 금액. 조정하지 않은 사람은 균등 분할 금액을 쓴다.
function buildTargets(
  selected: readonly string[],
  adjusted: Readonly<Record<string, number>>,
  perPerson: number,
): SettlementTargetAmount[] {
  return selected.map((userId) => ({
    userId,
    amount: adjusted[userId] ?? perPerson,
  }))
}

// 직접 조정한 금액의 합과 아직 조정하지 않은 대상자 수를 센다.
function summarizeAdjusted(
  selected: readonly string[],
  adjusted: Readonly<Record<string, number>>,
) {
  const adjustedIds = selected.filter((userId) => userId in adjusted)
  const adjustedSum = adjustedIds.reduce((acc, id) => acc + adjusted[id], 0)
  return { adjustedSum, freeCount: selected.length - adjustedIds.length }
}

// 총액과 대상 목록에서 금액 계산 결과를 한 번에 만든다 (화면 상태와 분리된 순수 계산).
// 직접 조정한 금액을 뺀 나머지를 조정하지 않은 대상자끼리 균등 분배한다.
function computeFigures(
  selected: readonly string[],
  adjusted: Readonly<Record<string, number>>,
  total: number,
) {
  const { adjustedSum, freeCount } = summarizeAdjusted(selected, adjusted)
  const remaining = Math.max(total - adjustedSum, 0)
  const { perPerson } = splitEqually(remaining, freeCount)
  const targets = buildTargets(selected, adjusted, perPerson)
  const sum = targets.reduce((acc, target) => acc + target.amount, 0)
  return { perPerson, targets, hostShare: total - sum }
}

function withoutKey(
  record: Record<string, number>,
  key: string,
): Record<string, number> {
  const next = { ...record }
  delete next[key]
  return next
}

function toggleId(list: readonly string[], userId: string): string[] {
  return list.includes(userId)
    ? list.filter((id) => id !== userId)
    : [...list, userId]
}

// 대상 선택과 개인별 금액 조정 상태. 값이 바뀔 때마다 onChange를 부른다.
function useTargetSelection(
  candidates: SettlementCandidate[],
  onChange: () => void,
) {
  const [selected, setSelected] = useState<string[]>(() =>
    candidates.map((c) => c.userId),
  )
  const [adjusted, setAdjusted] = useState<Record<string, number>>({})

  const mutate = (apply: () => void) => {
    apply()
    onChange()
  }

  return {
    selected,
    adjusted,
    toggle: (userId: string) =>
      mutate(() => {
        setSelected((prev) => toggleId(prev, userId))
        setAdjusted((prev) => withoutKey(prev, userId))
      }),
    adjust: (userId: string, amount: number) =>
      mutate(() => setAdjusted((prev) => ({ ...prev, [userId]: amount }))),
  }
}

// 정산 대상 선택과 개인별 금액 조정을 묶는다. 값이 바뀔 때마다 onChange를 부른다.
// totalOverride가 있으면(영수증 합계) 직접 입력한 총액 대신 그 값을 총액으로 쓴다.
export function useSettlementDraft(
  candidates: SettlementCandidate[],
  onChange: () => void,
  totalOverride: number | null = null,
) {
  const [manualTotal, setManualTotal] = useState(0)
  const total = totalOverride ?? manualTotal
  const { selected, adjusted, toggle, adjust } = useTargetSelection(
    candidates,
    onChange,
  )
  const figures = computeFigures(selected, adjusted, total)

  return {
    selected,
    total,
    targets: figures.targets,
    amountOf: (userId: string) => adjusted[userId] ?? figures.perPerson,
    hostShare: figures.hostShare,
    setTotal: (value: number) => {
      setManualTotal(value)
      onChange()
    },
    toggle,
    adjust,
  }
}
