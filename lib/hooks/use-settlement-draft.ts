'use client'

import { useState } from 'react'

import { splitEqually } from '@/lib/settlement/split'

export type SettlementCandidate = {
  userId: string
  displayName: string
  isHost: boolean
  defaultSelected: boolean
}

export type SettlementTargetAmount = { userId: string; amount: number }

// 저장된 정산을 고칠 때의 시작값. 기존 금액은 직접 지정한 값으로 취급한다.
export type SettlementDraftInitial = {
  total: number
  items: SettlementTargetAmount[]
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
// 주최자는 분할 인원에는 들어가지만 저장 대상이 아니며, 총액에서 대상 합계를 뺀 값을 부담한다.
function computeFigures(
  selected: readonly string[],
  adjusted: Readonly<Record<string, number>>,
  total: number,
  hostId: string | undefined,
) {
  const { adjustedSum, freeCount } = summarizeAdjusted(selected, adjusted)
  const remaining = Math.max(total - adjustedSum, 0)
  const { perPerson } = splitEqually(remaining, freeCount)
  const targets = selected
    .filter((userId) => userId !== hostId)
    .map((userId) => ({ userId, amount: adjusted[userId] ?? perPerson }))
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

function initialSelection(
  candidates: SettlementCandidate[],
  initial: SettlementDraftInitial | undefined,
): string[] {
  const saved = new Set(initial?.items.map((item) => item.userId))
  return candidates
    .filter((c) =>
      initial ? c.isHost || saved.has(c.userId) : c.defaultSelected,
    )
    .map((c) => c.userId)
}

function initialAmounts(initial: SettlementDraftInitial | undefined) {
  const entries = initial?.items.map((item) => [item.userId, item.amount])
  return Object.fromEntries(entries ?? []) as Record<string, number>
}

// 대상 선택과 개인별 금액 조정 상태. 값이 바뀔 때마다 onChange를 부른다.
function useTargetSelection(
  candidates: SettlementCandidate[],
  onChange: () => void,
  initial: SettlementDraftInitial | undefined,
) {
  const [selected, setSelected] = useState(() =>
    initialSelection(candidates, initial),
  )
  const [adjusted, setAdjusted] = useState(() => initialAmounts(initial))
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
    resplit: () => mutate(() => setAdjusted({})),
  }
}

// 정산 대상 선택과 개인별 금액 조정을 묶는다.
// totalOverride가 있으면(영수증 합계) 직접 입력한 총액 대신 그 값을 총액으로 쓴다.
export function useSettlementDraft(
  candidates: SettlementCandidate[],
  onChange: () => void,
  totalOverride: number | null = null,
  initial?: SettlementDraftInitial,
) {
  const [manualTotal, setManualTotal] = useState(initial?.total ?? 0)
  const total = totalOverride ?? manualTotal
  const selection = useTargetSelection(candidates, onChange, initial)
  const hostId = candidates.find((c) => c.isHost)?.userId
  const { selected, adjusted } = selection
  const figures = computeFigures(selected, adjusted, total, hostId)

  return {
    ...selection,
    total,
    targets: figures.targets,
    amountOf: (userId: string) => adjusted[userId] ?? figures.perPerson,
    hostShare: figures.hostShare,
    setTotal: (value: number) => {
      setManualTotal(value)
      onChange()
    },
  }
}
