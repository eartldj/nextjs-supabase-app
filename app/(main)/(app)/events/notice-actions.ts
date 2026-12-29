'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { clearGoneSession } from '@/lib/auth/clear-gone-session'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { EVENT_LOG_MESSAGES, EVENT_TABLE } from '@/lib/constants/event-rpc'
import { UUID_PATTERN } from '@/lib/constants/group-rpc'
import {
  AUTH_LOGIN_PATH,
  buildAuthHref,
  buildEventPath,
} from '@/lib/constants/routes'
import { createClient } from '@/lib/supabase/server'
import { validateNoticeContent } from '@/lib/validation/notice'

type NoticeActionResult = { message: string | null }
type ServerClient = Awaited<ReturnType<typeof createClient>>

function isUuid(value: unknown): boolean {
  return typeof value === 'string' && UUID_PATTERN.test(value)
}

// 공지 본문은 로그에 남기지 않는다 (error.details에는 행 내용이 담길 수 있다)
async function handleFailure(
  supabase: ServerClient,
  eventId: string,
  log: string,
  code: string | undefined,
  message: string,
): Promise<NoticeActionResult> {
  console.error(log, code)
  if (await clearGoneSession(supabase)) {
    redirect(buildAuthHref(AUTH_LOGIN_PATH, buildEventPath(eventId)))
  }
  return { message }
}

function succeed(eventId: string): NoticeActionResult {
  revalidatePath(buildEventPath(eventId))
  return { message: null }
}

export async function createNoticeAction(
  eventId: string,
  content: string,
): Promise<NoticeActionResult> {
  const failed = EVENT_MESSAGES.NOTICE_SAVE_FAILED
  if (!isUuid(eventId) || typeof content !== 'string') {
    return { message: failed }
  }
  const invalid = validateNoticeContent(content)
  if (invalid) return { message: invalid }

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data) return { message: EVENT_MESSAGES.LOGIN_REQUIRED }

  // 작성자는 세션에서만 정한다. 주최자 여부는 RLS가 판단한다
  const { error } = await supabase
    .from(EVENT_TABLE.NOTICES)
    .insert({ event_id: eventId, author_id: data.claims.sub, content })
  if (!error) return succeed(eventId)
  const log = EVENT_LOG_MESSAGES.CREATE_NOTICE_FAILED
  return handleFailure(supabase, eventId, log, error.code, failed)
}

// RLS가 막으면 오류 없이 0건이므로, 바뀐 행이 없으면 실패로 본다
export async function updateNoticeAction(
  eventId: string,
  noticeId: string,
  content: string,
): Promise<NoticeActionResult> {
  const failed = EVENT_MESSAGES.NOTICE_SAVE_FAILED
  if (!isUuid(eventId) || !isUuid(noticeId) || typeof content !== 'string') {
    return { message: failed }
  }
  const invalid = validateNoticeContent(content)
  if (invalid) return { message: invalid }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from(EVENT_TABLE.NOTICES)
    .update({ content })
    .eq('id', noticeId)
    .eq('event_id', eventId)
    .select('id')
  if (!error && data.length > 0) return succeed(eventId)
  const log = EVENT_LOG_MESSAGES.UPDATE_NOTICE_FAILED
  return handleFailure(supabase, eventId, log, error?.code, failed)
}

export async function deleteNoticeAction(
  eventId: string,
  noticeId: string,
): Promise<NoticeActionResult> {
  const failed = EVENT_MESSAGES.NOTICE_DELETE_FAILED
  if (!isUuid(eventId) || !isUuid(noticeId)) return { message: failed }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from(EVENT_TABLE.NOTICES)
    .delete()
    .eq('id', noticeId)
    .eq('event_id', eventId)
    .select('id')
  if (!error && data.length > 0) return succeed(eventId)
  const log = EVENT_LOG_MESSAGES.DELETE_NOTICE_FAILED
  return handleFailure(supabase, eventId, log, error?.code, failed)
}
