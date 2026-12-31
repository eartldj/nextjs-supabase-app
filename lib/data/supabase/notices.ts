// 공지 목록 조회. 참여자 확인과 최신순 정렬은 list_event_notices 함수가 한다.
import { EVENT_LOG_MESSAGES, EVENT_RPC } from '@/lib/constants/event-rpc'
import { readAllRows } from '@/lib/data/read-all'
import type { NoticeView } from '@/lib/data/repository'
import { createClient } from '@/lib/supabase/server'

export async function fetchNotices(
  eventId: string,
): Promise<NoticeView[] | null> {
  const supabase = await createClient()
  const { data, error } = await readAllRows((from, to) =>
    supabase
      .rpc(EVENT_RPC.LIST_NOTICES, { p_event_id: eventId })
      .range(from, to),
  )
  if (!data) {
    console.error(EVENT_LOG_MESSAGES.FETCH_NOTICES, error)
    return null
  }
  return data.map(({ author_name, ...notice }) => ({
    ...notice,
    authorName: author_name,
  }))
}
