// 참석 명단 조회. 누구에게 어떤 행을 보여 줄지는 list_event_attendance 함수가 판단한다.
import { cache } from 'react'

import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { EVENT_LOG_MESSAGES, EVENT_RPC } from '@/lib/constants/event-rpc'
import { GROUP_LOG_MESSAGES, GROUP_RPC } from '@/lib/constants/group-rpc'
import { RESPONSE_STATUS } from '@/lib/constants/status'
import { readAllRows } from '@/lib/data/read-all'
import type { Attendance, ResponseRow } from '@/lib/data/repository'
import { createClient } from '@/lib/supabase/server'

type ServerClient = Awaited<ReturnType<typeof createClient>>

function toResponseRow(row: {
  user_id: string
  display_name: string
  status: string
}): ResponseRow {
  const status = Object.values(RESPONSE_STATUS).find((s) => s === row.status)
  return {
    userId: row.user_id,
    displayName: row.display_name || EVENT_MESSAGES.UNKNOWN_NAME,
    status: status ?? RESPONSE_STATUS.UNANSWERED,
  }
}

// 정산 탭은 정산 목록과 대상 후보가 같은 명단을 읽으므로 요청 안에서 한 번만 조회한다.
// 인자가 같아야 캐시되므로 클라이언트는 받지 않고 안에서 만든다
const fetchRows = cache(
  async (eventId: string): Promise<ResponseRow[] | null> => {
    const supabase = await createClient()
    // 함수가 이름과 user_id로 정렬하므로 나눠 읽어도 순서가 유지된다
    const { data, error } = await readAllRows((from, to) =>
      supabase
        .rpc(EVENT_RPC.LIST_ATTENDANCE, { p_event_id: eventId })
        .range(from, to),
    )
    if (!data) {
      console.error(EVENT_LOG_MESSAGES.FETCH_ATTENDANCE, error)
      return null
    }
    return data.map(toResponseRow)
  },
)

async function fetchMemberIds(
  supabase: ServerClient,
  groupId: string,
): Promise<ReadonlySet<string> | null> {
  const { data, error } = await readAllRows((from, to) =>
    supabase
      .rpc(GROUP_RPC.LIST_MEMBERS, { p_group_id: groupId })
      .range(from, to),
  )
  if (!data) {
    console.error(GROUP_LOG_MESSAGES.FETCH_MEMBERS, error)
    return null
  }
  return new Set(data.map((row) => row.user_id))
}

// 초대 링크로 참여한 비멤버는 안내 대상이 아니므로 모임 멤버만 남긴다
function toUnanswered(
  rows: ResponseRow[],
  memberIds: ReadonlySet<string>,
): ResponseRow[] {
  return rows.filter(
    (row) =>
      row.status === RESPONSE_STATUS.UNANSWERED && memberIds.has(row.userId),
  )
}

// unansweredGroupId는 주최자이면서 모임 이벤트일 때만 값이 있다
export async function fetchAttendance(
  eventId: string,
  unansweredGroupId: string | null,
): Promise<Attendance | null> {
  const supabase = await createClient()
  const [rows, memberIds] = await Promise.all([
    fetchRows(eventId),
    unansweredGroupId ? fetchMemberIds(supabase, unansweredGroupId) : null,
  ])
  if (!rows || (unansweredGroupId && !memberIds)) return null
  return {
    rows,
    unanswered: memberIds ? toUnanswered(rows, memberIds) : null,
  }
}
