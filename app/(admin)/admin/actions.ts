'use server'

import { revalidatePath } from 'next/cache'

import {
  ADMIN_ERROR_FORBIDDEN,
  ADMIN_LAYOUT_ROUTE,
  ADMIN_LOG_MESSAGES,
  ADMIN_RPC,
} from '@/lib/constants/admin-db'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { UUID_PATTERN } from '@/lib/constants/group-rpc'
import { USER_STATUS, type UserStatus } from '@/lib/constants/status'
import { createSignedInClient } from '@/lib/supabase/signed-in-client'

export type AdminActionResult = { message: string }

// DB 함수의 오류 코드별 안내 (docs/DATABASE.md 10.6절)
const RPC_ERROR_MESSAGES: Record<string, string> = {
  [ADMIN_ERROR_FORBIDDEN]: ADMIN_MESSAGES.ACTION_FORBIDDEN,
  event_not_found: ADMIN_MESSAGES.ERROR_EVENT_NOT_FOUND,
  already_cancelled: ADMIN_MESSAGES.ERROR_ALREADY_CANCELLED,
  not_cancellable: ADMIN_MESSAGES.ERROR_NOT_CANCELLABLE,
  user_not_found: ADMIN_MESSAGES.ERROR_USER_NOT_FOUND,
  not_cancelled: ADMIN_MESSAGES.ERROR_NOT_CANCELLED,
  not_restorable: ADMIN_MESSAGES.ERROR_NOT_RESTORABLE,
  cannot_target_self: ADMIN_MESSAGES.SELF_ACTION_BLOCKED,
  cannot_target_admin: ADMIN_MESSAGES.ADMIN_ACTION_BLOCKED,
  same_status: ADMIN_MESSAGES.ERROR_SAME_STATUS,
}

function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value)
}

// 성공과 거부 모두 목록을 다시 읽어, 다른 곳에서 바뀐 상태가 화면에 남지 않게 한다
function toResult(
  error: { message: string } | null,
  doneMessage: string,
  logMessage: string,
): AdminActionResult {
  revalidatePath(ADMIN_LAYOUT_ROUTE, 'layout')
  if (!error) return { message: doneMessage }
  console.error(logMessage, error)
  return {
    message: RPC_ERROR_MESSAGES[error.message] ?? ADMIN_MESSAGES.ACTION_FAILED,
  }
}

// 관리자 여부는 DB 함수가 판단한다. 여기서는 입력 형식과 세션만 확인한다
export async function cancelAdminEventAction(
  eventId: string,
): Promise<AdminActionResult> {
  if (!isUuid(eventId)) return { message: ADMIN_MESSAGES.ACTION_FAILED }
  const supabase = await createSignedInClient()
  if (!supabase) return { message: ADMIN_MESSAGES.ACTION_FORBIDDEN }
  const { error } = await supabase.rpc(ADMIN_RPC.CANCEL_EVENT, {
    p_event_id: eventId,
  })
  return toResult(
    error,
    ADMIN_MESSAGES.CANCEL_EVENT_DONE,
    ADMIN_LOG_MESSAGES.CANCEL_EVENT,
  )
}

export async function restoreAdminEventAction(
  eventId: string,
): Promise<AdminActionResult> {
  if (!isUuid(eventId)) return { message: ADMIN_MESSAGES.ACTION_FAILED }
  const supabase = await createSignedInClient()
  if (!supabase) return { message: ADMIN_MESSAGES.ACTION_FORBIDDEN }
  const { error } = await supabase.rpc(ADMIN_RPC.RESTORE_EVENT, {
    p_event_id: eventId,
  })
  return toResult(
    error,
    ADMIN_MESSAGES.RESTORE_EVENT_DONE,
    ADMIN_LOG_MESSAGES.RESTORE_EVENT,
  )
}

export async function setUserStatusAction(
  userId: string,
  status: UserStatus,
): Promise<AdminActionResult> {
  if (!isUuid(userId) || !Object.values(USER_STATUS).includes(status)) {
    return { message: ADMIN_MESSAGES.ACTION_FAILED }
  }
  const supabase = await createSignedInClient()
  if (!supabase) return { message: ADMIN_MESSAGES.ACTION_FORBIDDEN }
  const { error } = await supabase.rpc(ADMIN_RPC.SET_USER_STATUS, {
    p_user_id: userId,
    p_status: status,
  })
  const doneMessage =
    status === USER_STATUS.SUSPENDED
      ? ADMIN_MESSAGES.SUSPEND_USER_DONE
      : ADMIN_MESSAGES.RESUME_USER_DONE
  return toResult(error, doneMessage, ADMIN_LOG_MESSAGES.SET_USER_STATUS)
}
