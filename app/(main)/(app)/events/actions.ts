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
import { INVITE_CODE_PATTERN } from '@/lib/constants/invite'
import {
  INVITE_MESSAGES,
  INVITE_SHARE_MESSAGES,
} from '@/lib/constants/invite-messages'
import {
  AUTH_LOGIN_PATH,
  buildAuthHref,
  buildEventPath,
  buildGroupPath,
  buildInvitePath,
} from '@/lib/constants/routes'
import { fromDateTimeLocalValue } from '@/lib/format-datetime'
import { toLogReason } from '@/lib/supabase/to-log-reason'
import type { Database } from '@/lib/supabase/database.types'
import { createSignedInClient } from '@/lib/supabase/signed-in-client'
import {
  validateEventForm,
  type EventFormErrors,
  type EventFormInput,
} from '@/lib/validation/event'

export type EventActionResult = {
  errors: EventFormErrors | null
  message: string | null
}

type Functions = Database['public']['Functions']
type CreateArgs = Functions['create_event']['Args']
type UpdateArgs = Functions['update_event']['Args']
type EventArgs = Omit<UpdateArgs, 'p_event_id'>

const RPC_ERROR_MESSAGES: Record<string, string> = {
  [EVENT_RPC_ERROR.STARTS_IN_PAST]: EVENT_MESSAGES.FORM_STARTS_AT_PAST,
  [EVENT_RPC_ERROR.CAPACITY_BELOW_ATTENDING]:
    EVENT_MESSAGES.FORM_CAPACITY_BELOW_ATTENDING,
  [EVENT_RPC_ERROR.ALREADY_CANCELLED]: EVENT_MESSAGES.ALREADY_CANCELLED,
  [EVENT_RPC_ERROR.NOT_CANCELLABLE]: EVENT_MESSAGES.CANCEL_STARTED,
}

function failure(message: string): EventActionResult {
  return { errors: null, message }
}

const INPUT_KEYS = [
  'title',
  'startsAt',
  'location',
  'description',
  'capacity',
] as const

function isEventInput(input: unknown): input is EventFormInput {
  if (typeof input !== 'object' || input === null) return false
  const record = input as Record<string, unknown>
  return INPUT_KEYS.every((key) => typeof record[key] === 'string')
}

// 클라이언트 검증은 우회될 수 있으므로 서버에서 다시 검증하고 DB 인자로 바꾼다
function parseEventInput(
  input: unknown,
): { args: EventArgs } | { result: EventActionResult } {
  if (!isEventInput(input)) {
    return { result: failure(EVENT_MESSAGES.SAVE_FAILED) }
  }
  const errors = validateEventForm(input)
  if (Object.keys(errors).length > 0) {
    return { result: { errors, message: null } }
  }
  const startsAt = fromDateTimeLocalValue(input.startsAt)
  if (!startsAt) {
    return { result: failure(EVENT_MESSAGES.FORM_STARTS_AT_INVALID) }
  }
  const capacity = input.capacity.trim()
  return {
    args: {
      p_title: input.title,
      p_starts_at: startsAt,
      p_location: input.location,
      p_description: input.description,
      // 생성 타입은 null 허용을 표현하지 못한다. null은 정원 제한 없음이다
      p_capacity: (capacity ? Number(capacity) : null) as number,
    },
  }
}

export async function createEventAction(
  groupId: string | null,
  input: EventFormInput,
): Promise<EventActionResult> {
  if (groupId !== null && !UUID_PATTERN.test(String(groupId))) {
    return failure(EVENT_MESSAGES.SAVE_FAILED)
  }
  const parsed = parseEventInput(input)
  if ('result' in parsed) return parsed.result
  const supabase = await createSignedInClient()
  if (!supabase) return failure(EVENT_MESSAGES.LOGIN_REQUIRED)

  // 단독 이벤트는 모임 id가 null이다
  const args: CreateArgs = { ...parsed.args, p_group_id: groupId as string }
  const { data: eventId, error } = await supabase.rpc(EVENT_RPC.CREATE, args)
  if (error || !eventId) {
    console.error(EVENT_LOG_MESSAGES.CREATE_FAILED, toLogReason(error))
    return failure(
      RPC_ERROR_MESSAGES[error?.message ?? ''] ?? EVENT_MESSAGES.SAVE_FAILED,
    )
  }
  if (groupId) revalidatePath(buildGroupPath(groupId))
  // redirect는 예외로 동작하므로 try 밖에서 호출한다
  redirect(buildEventPath(eventId))
}

// 주최자만 수정할 수 있다. 권한과 정원 검사는 DB 함수가 한다
export async function updateEventAction(
  eventId: string,
  input: EventFormInput,
): Promise<EventActionResult> {
  if (typeof eventId !== 'string' || !UUID_PATTERN.test(eventId)) {
    return failure(EVENT_MESSAGES.SAVE_FAILED)
  }
  const parsed = parseEventInput(input)
  if ('result' in parsed) return parsed.result
  const supabase = await createSignedInClient()
  if (!supabase) return failure(EVENT_MESSAGES.LOGIN_REQUIRED)

  const { error } = await supabase.rpc(EVENT_RPC.UPDATE, {
    ...parsed.args,
    p_event_id: eventId,
  })
  if (error) {
    console.error(EVENT_LOG_MESSAGES.UPDATE_FAILED, toLogReason(error))
    return failure(
      RPC_ERROR_MESSAGES[error.message] ?? EVENT_MESSAGES.SAVE_FAILED,
    )
  }
  revalidatePath(buildEventPath(eventId))
  redirect(buildEventPath(eventId))
}

// 삭제하지 않고 '취소됨'으로 바꾼다
export async function cancelEventAction(
  eventId: string,
): Promise<EventActionResult> {
  if (typeof eventId !== 'string' || !UUID_PATTERN.test(eventId)) {
    return failure(EVENT_MESSAGES.CANCEL_FAILED)
  }
  const supabase = await createSignedInClient()
  if (!supabase) return failure(EVENT_MESSAGES.LOGIN_REQUIRED)

  const { error } = await supabase.rpc(EVENT_RPC.CANCEL, {
    p_event_id: eventId,
  })
  if (error) {
    console.error(EVENT_LOG_MESSAGES.CANCEL_FAILED, toLogReason(error))
    return failure(
      RPC_ERROR_MESSAGES[error.message] ?? EVENT_MESSAGES.CANCEL_FAILED,
    )
  }
  revalidatePath(buildEventPath(eventId))
  redirect(buildEventPath(eventId))
}

// 초대 코드로 참여한다. 이미 참여자·주최자·모임 멤버여도 같은 상세로 이동한다.
// 코드가 없는지 틀렸는지 구분하지 않고 같은 문구를 돌려준다.
export async function joinEventAction(
  code: string,
): Promise<{ message: string }> {
  if (typeof code !== 'string' || !INVITE_CODE_PATTERN.test(code)) {
    return { message: INVITE_MESSAGES.EVENT_JOIN_FAILED }
  }
  const supabase = await createSignedInClient()
  // 초대 화면을 연 뒤 세션이 끊겼을 수 있어 로그인 후 이 초대로 돌아오게 한다
  if (!supabase) {
    redirect(buildAuthHref(AUTH_LOGIN_PATH, buildInvitePath(code)))
  }

  const { data: eventId, error } = await supabase.rpc(EVENT_RPC.JOIN, {
    p_code: code,
  })
  if (error || !eventId) {
    console.error(EVENT_LOG_MESSAGES.JOIN_FAILED, toLogReason(error))
    if (await clearGoneSession(supabase)) {
      redirect(buildAuthHref(AUTH_LOGIN_PATH, buildInvitePath(code)))
    }
    return { message: INVITE_MESSAGES.EVENT_JOIN_FAILED }
  }
  redirect(buildEventPath(eventId))
}

// 주최자만 재발급할 수 있다. 권한은 DB 함수가 판단하고, 성공하면 상세를 다시 불러온다.
export async function reissueEventInviteAction(
  eventId: string,
): Promise<{ message: string }> {
  if (typeof eventId !== 'string' || !UUID_PATTERN.test(eventId)) {
    return { message: INVITE_SHARE_MESSAGES.REISSUE_FAILED }
  }
  const supabase = await createSignedInClient()
  if (!supabase) return { message: EVENT_MESSAGES.LOGIN_REQUIRED }

  const { error } = await supabase.rpc(EVENT_RPC.REISSUE_INVITE_CODE, {
    p_event_id: eventId,
  })
  if (error) {
    console.error(EVENT_LOG_MESSAGES.REISSUE_FAILED, toLogReason(error))
    return { message: INVITE_SHARE_MESSAGES.REISSUE_FAILED }
  }
  revalidatePath(buildEventPath(eventId))
  return { message: INVITE_SHARE_MESSAGES.REISSUE_DONE }
}
