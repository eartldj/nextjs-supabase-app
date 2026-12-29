// 참석 명단 조회. 누구에게 어떤 행을 보여 줄지는 list_event_attendance 함수가 판단한다.
import { EVENT_LOG_MESSAGES, EVENT_RPC } from '@/lib/constants/event-rpc'
import { RESPONSE_STATUS } from '@/lib/constants/status'
import type { Attendance, ResponseRow } from '@/lib/data/repository'
import { createClient } from '@/lib/supabase/server'

function toResponseRow(row: {
  user_id: string
  display_name: string
  status: string
}): ResponseRow {
  const status = Object.values(RESPONSE_STATUS).find((s) => s === row.status)
  return {
    userId: row.user_id,
    displayName: row.display_name,
    status: status ?? RESPONSE_STATUS.UNANSWERED,
  }
}

// showUnanswered는 주최자이면서 모임 이벤트일 때만 true다
export async function fetchAttendance(
  eventId: string,
  showUnanswered: boolean,
): Promise<Attendance | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc(EVENT_RPC.LIST_ATTENDANCE, {
    p_event_id: eventId,
  })
  if (error) {
    console.error(EVENT_LOG_MESSAGES.FETCH_ATTENDANCE, error)
    return null
  }
  const rows = data.map(toResponseRow)
  return {
    rows,
    unanswered: showUnanswered
      ? rows.filter((row) => row.status === RESPONSE_STATUS.UNANSWERED)
      : null,
  }
}
