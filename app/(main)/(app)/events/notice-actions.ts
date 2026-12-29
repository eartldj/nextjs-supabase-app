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

async function insertNotice(
  eventId: string,
  content: string,
): Promise<{ message: string | null }> {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data) return { message: EVENT_MESSAGES.LOGIN_REQUIRED }

  // 작성자는 세션에서만 정한다. 주최자 여부는 RLS가 판단한다
  const { error } = await supabase
    .from(EVENT_TABLE.NOTICES)
    .insert({ event_id: eventId, author_id: data.claims.sub, content })
  if (!error) return { message: null }

  // 공지 본문은 로그에 남기지 않는다 (error.details에는 행 내용이 담길 수 있다)
  console.error(EVENT_LOG_MESSAGES.CREATE_NOTICE_FAILED, error.code)
  if (await clearGoneSession(supabase)) {
    redirect(buildAuthHref(AUTH_LOGIN_PATH, buildEventPath(eventId)))
  }
  return { message: EVENT_MESSAGES.NOTICE_SAVE_FAILED }
}

export async function createNoticeAction(
  eventId: string,
  content: string,
): Promise<{ message: string | null }> {
  if (typeof eventId !== 'string' || !UUID_PATTERN.test(eventId)) {
    return { message: EVENT_MESSAGES.NOTICE_SAVE_FAILED }
  }
  if (typeof content !== 'string') {
    return { message: EVENT_MESSAGES.NOTICE_SAVE_FAILED }
  }
  const invalid = validateNoticeContent(content)
  if (invalid) return { message: invalid }

  const result = await insertNotice(eventId, content)
  if (result.message === null) revalidatePath(buildEventPath(eventId))
  return result
}
