'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { clearGoneSession } from '@/lib/auth/clear-gone-session'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { UUID_PATTERN } from '@/lib/constants/group-rpc'
import {
  AUTH_LOGIN_PATH,
  buildAuthHref,
  buildEventPath,
} from '@/lib/constants/routes'
import {
  SETTLEMENT_LOG_MESSAGES,
  SETTLEMENT_RPC,
  SETTLEMENT_RPC_ERROR,
  SETTLEMENT_STALE_ERRORS,
} from '@/lib/constants/settlement-rpc'
import {
  REMITTANCE_STATUS,
  type RemittanceStatus,
} from '@/lib/constants/status'
import { createClient } from '@/lib/supabase/server'
import {
  checkSettlementForm,
  type SettlementInput,
  type SettlementTarget,
} from '@/lib/validation/settlement'

type SettlementActionResult = { message: string | null }

const RPC_ERROR_MESSAGES: Record<string, string> = {
  [SETTLEMENT_RPC_ERROR.INVALID_TITLE]: EVENT_MESSAGES.SETTLEMENT_ITEM_EMPTY,
  [SETTLEMENT_RPC_ERROR.INVALID_TOTAL]: EVENT_MESSAGES.SETTLEMENT_TOTAL_INVALID,
  [SETTLEMENT_RPC_ERROR.INVALID_ACCOUNT]:
    EVENT_MESSAGES.SETTLEMENT_ACCOUNT_INVALID,
  [SETTLEMENT_RPC_ERROR.NO_TARGET]: EVENT_MESSAGES.SETTLEMENT_NO_TARGET,
  [SETTLEMENT_RPC_ERROR.INVALID_TARGET]:
    EVENT_MESSAGES.SETTLEMENT_TARGET_INVALID,
  [SETTLEMENT_RPC_ERROR.OVER_TOTAL]: EVENT_MESSAGES.SETTLEMENT_OVER_TOTAL,
}

function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value)
}

function isTarget(value: unknown): value is SettlementTarget {
  if (typeof value !== 'object' || value === null) return false
  const { userId, amount } = value as Record<string, unknown>
  return isUuid(userId) && typeof amount === 'number'
}

// Server Action 인자는 외부 입력이므로 형태부터 확인한다
function isSettlementInput(value: unknown): value is SettlementInput {
  if (typeof value !== 'object' || value === null) return false
  const input = value as Record<string, unknown>
  const texts = [input.title, input.bank, input.accountNumber, input.holder]
  return (
    texts.every((text) => typeof text === 'string') &&
    typeof input.total === 'number' &&
    Array.isArray(input.targets) &&
    input.targets.every(isTarget)
  )
}

function findInputError(input: SettlementInput): string | null {
  const { errors, accountError } = checkSettlementForm(input, input)
  return Object.values(errors)[0] ?? accountError
}

function toRpcArgs(
  eventId: string,
  settlementId: string | null,
  input: SettlementInput,
) {
  return {
    p_event_id: eventId,
    // 생성 타입은 null 허용을 표현하지 못한다. null은 새 정산이다
    p_settlement_id: settlementId as string,
    p_title: input.title,
    p_total: input.total,
    p_bank: input.bank,
    p_account_number: input.accountNumber,
    p_holder: input.holder,
    p_targets: input.targets.map((t) => ({
      user_id: t.userId,
      amount: t.amount,
    })),
  }
}

export async function saveSettlementAction(
  eventId: string,
  settlementId: string | null,
  input: SettlementInput,
): Promise<SettlementActionResult> {
  const failed = EVENT_MESSAGES.SETTLEMENT_SAVE_FAILED
  const validId = settlementId === null || isUuid(settlementId)
  if (!isUuid(eventId) || !validId || !isSettlementInput(input)) {
    return { message: failed }
  }
  const invalid = findInputError(input)
  if (invalid) return { message: invalid }

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data) return { message: EVENT_MESSAGES.LOGIN_REQUIRED }

  const args = toRpcArgs(eventId, settlementId, input)
  const { error } = await supabase.rpc(SETTLEMENT_RPC.SAVE, args)
  if (!error) {
    revalidatePath(buildEventPath(eventId))
    return { message: null }
  }
  // 오류 상세에는 계좌번호가 담길 수 있어 코드와 함수의 고정 문자열만 남긴다
  const known = RPC_ERROR_MESSAGES[error.message]
  const reason = known ? error.message : error.code
  console.error(SETTLEMENT_LOG_MESSAGES.SAVE_FAILED, reason)
  if (await clearGoneSession(supabase)) {
    redirect(buildAuthHref(AUTH_LOGIN_PATH, buildEventPath(eventId)))
  }
  return { message: known ?? failed }
}

export type RemittanceChange = {
  eventId: string
  settlementId: string
  userId: string
  status: RemittanceStatus
  // 화면에서 본 금액. 그사이 금액이 바뀌었으면 DB가 거부한다
  amount: number
}

function isRemittanceChange(value: unknown): value is RemittanceChange {
  if (typeof value !== 'object' || value === null) return false
  const input = value as Record<string, unknown>
  const statuses: unknown[] = Object.values(REMITTANCE_STATUS)
  return (
    [input.eventId, input.settlementId, input.userId].every(isUuid) &&
    statuses.includes(input.status) &&
    Number.isInteger(input.amount)
  )
}

async function handleStatusError(
  supabase: Awaited<ReturnType<typeof createClient>>,
  error: { message: string; code: string },
  eventPath: string,
): Promise<SettlementActionResult> {
  const stale = SETTLEMENT_STALE_ERRORS.includes(error.message)
  const reason = stale ? error.message : error.code
  console.error(SETTLEMENT_LOG_MESSAGES.STATUS_FAILED, reason)
  if (await clearGoneSession(supabase)) {
    redirect(buildAuthHref(AUTH_LOGIN_PATH, eventPath))
  }
  if (!stale) return { message: EVENT_MESSAGES.SETTLEMENT_STATUS_FAILED }
  revalidatePath(eventPath)
  return { message: EVENT_MESSAGES.SETTLEMENT_STATUS_CHANGED }
}

export async function setRemittanceStatusAction(
  change: RemittanceChange,
): Promise<SettlementActionResult> {
  if (!isRemittanceChange(change)) {
    return { message: EVENT_MESSAGES.SETTLEMENT_STATUS_FAILED }
  }
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data) return { message: EVENT_MESSAGES.LOGIN_REQUIRED }

  const { error } = await supabase.rpc(SETTLEMENT_RPC.SET_STATUS, {
    p_settlement_id: change.settlementId,
    p_user_id: change.userId,
    p_status: change.status,
    p_amount: change.amount,
  })
  const eventPath = buildEventPath(change.eventId)
  if (error) return handleStatusError(supabase, error, eventPath)
  revalidatePath(eventPath)
  return { message: null }
}
