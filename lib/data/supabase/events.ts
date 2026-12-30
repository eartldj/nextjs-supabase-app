// 이벤트 조회의 Supabase 구현. 볼 수 있는지는 RLS가 판단하므로 행이 없으면 접근 불가로 본다.
import { cache } from 'react'

import {
  EVENT_COLUMNS,
  EVENT_LOG_MESSAGES,
  EVENT_RPC,
  EVENT_TABLE,
} from '@/lib/constants/event-rpc'
import { UUID_PATTERN } from '@/lib/constants/group-rpc'
import {
  EVENT_STATUS,
  RESPONSE_STATUS,
  type ResponseStatus,
} from '@/lib/constants/status'
import { getRemainingSeats, isEventFull } from '@/lib/data/derive'
import type { DataRepository, EventDetail } from '@/lib/data/repository'
import { createClient } from '@/lib/supabase/server'
import { fetchAttendance } from './attendance'
import { fetchNotices } from './notices'
import { fetchSettlements } from './settlements'

type ServerClient = Awaited<ReturnType<typeof createClient>>

async function fetchEvent(supabase: ServerClient, eventId: string) {
  const { data, error } = await supabase
    .from(EVENT_TABLE.EVENTS)
    .select(EVENT_COLUMNS)
    .eq('id', eventId)
    .maybeSingle()
  if (error) console.error(EVENT_LOG_MESSAGES.FETCH_EVENT, error)
  if (!data) return null
  const status =
    data.status === EVENT_STATUS.CANCELLED
      ? EVENT_STATUS.CANCELLED
      : EVENT_STATUS.SCHEDULED
  return { ...data, status }
}

// 모임 멤버가 아니면 RLS가 이름을 주지 않아 null이다
async function fetchGroupName(
  supabase: ServerClient,
  groupId: string | null,
): Promise<string | null> {
  if (groupId === null) return null
  const { data, error } = await supabase
    .from(EVENT_TABLE.GROUPS)
    .select('name')
    .eq('id', groupId)
    .maybeSingle()
  if (error) console.error(EVENT_LOG_MESSAGES.FETCH_GROUP_NAME, error)
  return data?.name ?? null
}

async function fetchMyStatus(
  supabase: ServerClient,
  eventId: string,
  viewerId: string,
): Promise<ResponseStatus> {
  const { data, error } = await supabase
    .from(EVENT_TABLE.RESPONSES)
    .select('status')
    .eq('event_id', eventId)
    .eq('user_id', viewerId)
    .maybeSingle()
  if (error) console.error(EVENT_LOG_MESSAGES.FETCH_RESPONSE, error)
  const found = Object.values(RESPONSE_STATUS).find((s) => s === data?.status)
  return found ?? RESPONSE_STATUS.UNANSWERED
}

async function fetchAttendingCount(
  supabase: ServerClient,
  eventId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from(EVENT_TABLE.RESPONSES)
    .select('user_id', { count: 'exact', head: true })
    .eq('event_id', eventId)
    .eq('status', RESPONSE_STATUS.ATTENDING)
  if (error) console.error(EVENT_LOG_MESSAGES.FETCH_ATTENDING, error)
  return count ?? 0
}

async function fetchInviteCode(
  supabase: ServerClient,
  eventId: string,
): Promise<string | null> {
  const { data, error } = await supabase.rpc(EVENT_RPC.GET_INVITE_CODE, {
    p_event_id: eventId,
  })
  if (error) console.error(EVENT_LOG_MESSAGES.FETCH_INVITE_CODE, error)
  return error ? null : data
}

// 상세 화면의 여러 영역이 같은 이벤트를 읽으므로 요청 안에서 한 번만 조회한다
const getEventDetail = cache(
  async (
    viewerId: string | null,
    eventId: string,
  ): Promise<EventDetail | null> => {
    if (viewerId === null || !UUID_PATTERN.test(eventId)) return null
    const supabase = await createClient()
    const event = await fetchEvent(supabase, eventId)
    if (!event) return null

    const canManage = event.host_id === viewerId
    const [groupName, myStatus, attendingCount, inviteCode] = await Promise.all(
      [
        fetchGroupName(supabase, event.group_id),
        fetchMyStatus(supabase, eventId, viewerId),
        fetchAttendingCount(supabase, eventId),
        canManage ? fetchInviteCode(supabase, eventId) : null,
      ],
    )
    return {
      event,
      groupName,
      canManage,
      inviteCode,
      myStatus,
      attendingCount,
      remainingSeats: getRemainingSeats(event.capacity, attendingCount),
      isFull: isEventFull(event.capacity, attendingCount),
    }
  },
)

// 카풀(보류) 탭은 아직 연결하지 않았다. 그전까지 볼 수 있는 이벤트에는 빈 결과를 준다
async function emptyWhenVisible<T>(
  viewerId: string | null,
  eventId: string,
  empty: T,
): Promise<T | null> {
  return (await getEventDetail(viewerId, eventId)) ? empty : null
}

// 볼 수 없는 이벤트면 탭 조회를 하지 않고 null을 돌려준다
async function getAttendance(viewerId: string | null, eventId: string) {
  const detail = await getEventDetail(viewerId, eventId)
  if (!detail) return null
  const unansweredGroupId = detail.canManage ? detail.event.group_id : null
  return fetchAttendance(eventId, unansweredGroupId)
}

async function listNotices(viewerId: string | null, eventId: string) {
  if (!(await getEventDetail(viewerId, eventId))) return null
  return fetchNotices(eventId)
}

async function listSettlements(viewerId: string | null, eventId: string) {
  if (!(await getEventDetail(viewerId, eventId))) return null
  return fetchSettlements(eventId)
}

export const eventRepository: Pick<
  DataRepository,
  | 'getEventDetail'
  | 'getAttendance'
  | 'listNotices'
  | 'listCarpools'
  | 'listSettlements'
> = {
  getEventDetail,
  getAttendance,
  listNotices,
  listCarpools: (viewerId, eventId) => emptyWhenVisible(viewerId, eventId, []),
  listSettlements,
}
