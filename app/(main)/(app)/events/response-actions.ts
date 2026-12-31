'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { clearGoneSession } from '@/lib/auth/clear-gone-session'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import {
  EVENT_LOG_MESSAGES,
  EVENT_RPC,
  EVENT_RPC_ERROR,
} from '@/lib/constants/event-rpc'
import { UUID_PATTERN } from '@/lib/constants/group-rpc'
import {
  AUTH_LOGIN_PATH,
  buildAuthHref,
  buildEventPath,
} from '@/lib/constants/routes'
import {
  RESPONSE_STATUS,
  type SelectableResponseStatus,
} from '@/lib/constants/status'
import { toLogReason } from '@/lib/supabase/to-log-reason'
import { createSignedInClient } from '@/lib/supabase/signed-in-client'

const SELECTABLE_STATUSES: string[] = [
  RESPONSE_STATUS.ATTENDING,
  RESPONSE_STATUS.MAYBE,
  RESPONSE_STATUS.DECLINED,
]

const RESPOND_ERROR_MESSAGES: Record<string, string> = {
  [EVENT_RPC_ERROR.EVENT_FULL]: EVENT_MESSAGES.RESPONSE_FULL_NOTICE,
  [EVENT_RPC_ERROR.EVENT_CANCELLED]: EVENT_MESSAGES.RESPONSE_CANCELLED,
}

// 본인 응답만 저장한다. 참여 여부와 정원은 DB 함수가 판단한다
export async function respondEventAction(
  eventId: string,
  status: SelectableResponseStatus,
): Promise<{ message: string | null }> {
  const isValidInput =
    typeof eventId === 'string' &&
    UUID_PATTERN.test(eventId) &&
    SELECTABLE_STATUSES.includes(status)
  if (!isValidInput) return { message: EVENT_MESSAGES.RESPONSE_FAILED }
  const supabase = await createSignedInClient()
  if (!supabase) return { message: EVENT_MESSAGES.LOGIN_REQUIRED }

  const { error } = await supabase.rpc(EVENT_RPC.RESPOND, {
    p_event_id: eventId,
    p_status: status,
  })
  if (error) {
    console.error(EVENT_LOG_MESSAGES.RESPOND_FAILED, toLogReason(error))
    if (await clearGoneSession(supabase)) {
      redirect(buildAuthHref(AUTH_LOGIN_PATH, buildEventPath(eventId)))
    }
  }
  // 거절된 경우에도 참석 인원이 바뀌었을 수 있어 다시 불러온다
  revalidatePath(buildEventPath(eventId))
  if (!error) return { message: null }
  return {
    message:
      RESPOND_ERROR_MESSAGES[error.message] ?? EVENT_MESSAGES.RESPONSE_FAILED,
  }
}
