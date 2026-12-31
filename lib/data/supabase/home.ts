// 내 홈 조회. 볼 수 있는 행은 RLS가 거르고, 응답과 송금은 본인 것만 골라 읽는다.
import { EVENT_TABLE } from '@/lib/constants/event-rpc'
import { GROUP_TABLE } from '@/lib/constants/group-rpc'
import {
  HOME_EVENT_SELECT,
  HOME_GROUP_SELECT,
  HOME_LOG_MESSAGES,
  HOME_REMIT_SELECT,
  HOME_TABLE,
} from '@/lib/constants/home-db'
import { REMITTANCE_STATUS } from '@/lib/constants/status'
import {
  buildRespondTodos,
  toEventStatus,
  toResponseStatus,
} from '@/lib/data/derive'
import { toStorageImageUrl } from '@/lib/data/image-url'
import { readAllRows } from '@/lib/data/read-all'
import type {
  GroupSummary,
  HomeData,
  HomeEventItem,
  HomeTodo,
} from '@/lib/data/repository'
import { createClient } from '@/lib/supabase/server'

type ServerClient = Awaited<ReturnType<typeof createClient>>

async function fetchUpcoming(
  supabase: ServerClient,
  viewerId: string,
): Promise<HomeEventItem[] | null> {
  const now = new Date().toISOString()
  const { data, error } = await readAllRows((from, to) =>
    supabase
      .from(EVENT_TABLE.EVENTS)
      .select(HOME_EVENT_SELECT)
      .eq('event_responses.user_id', viewerId)
      .gt('starts_at', now)
      .order('starts_at', { ascending: true })
      .order('id')
      .range(from, to),
  )
  if (!data) {
    console.error(HOME_LOG_MESSAGES.FETCH_EVENTS, error)
    return null
  }
  return data.map(({ groups, event_responses, ...row }) => ({
    event: {
      ...row,
      status: toEventStatus(row.status),
      image_url: toStorageImageUrl(row.image_url),
    },
    groupName: groups?.name ?? null,
    myStatus: toResponseStatus(event_responses[0]?.status),
  }))
}

// 주최자에게는 대상 전원의 행이 보이므로 user_id로 반드시 거른다
async function fetchRemitTodos(
  supabase: ServerClient,
  viewerId: string,
): Promise<HomeTodo[] | null> {
  const { data, error } = await readAllRows((from, to) =>
    supabase
      .from(HOME_TABLE.SETTLEMENT_ITEMS)
      .select(HOME_REMIT_SELECT)
      .eq('user_id', viewerId)
      .eq('status', REMITTANCE_STATUS.UNPAID)
      .order('settlement_id')
      .range(from, to),
  )
  if (!data) {
    console.error(HOME_LOG_MESSAGES.FETCH_REMIT, error)
    return null
  }
  return data
    .sort((a, b) =>
      b.settlements.created_at.localeCompare(a.settlements.created_at),
    )
    .map(({ amount, settlements }) => ({
      kind: 'remit',
      eventId: settlements.event_id,
      settlementId: settlements.id,
      settlementTitle: settlements.title,
      amount,
    }))
}

async function fetchGroups(
  supabase: ServerClient,
): Promise<GroupSummary[] | null> {
  const { data, error } = await readAllRows((from, to) =>
    supabase
      .from(GROUP_TABLE.GROUPS)
      .select(HOME_GROUP_SELECT)
      .order('created_at', { ascending: false })
      .order('id')
      .range(from, to),
  )
  if (!data) {
    console.error(HOME_LOG_MESSAGES.FETCH_GROUPS, error)
    return null
  }
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    imageUrl: toStorageImageUrl(row.image_url),
    memberCount: row.group_members[0]?.count ?? 0,
  }))
}

// 일부만 보이면 할 일이 없는 것처럼 오해하므로 하나라도 실패하면 null
export async function getHomeData(
  viewerId: string | null,
): Promise<HomeData | null> {
  if (viewerId === null) return null
  const supabase = await createClient()
  const [upcoming, remitTodos, groups] = await Promise.all([
    fetchUpcoming(supabase, viewerId),
    fetchRemitTodos(supabase, viewerId),
    fetchGroups(supabase),
  ])
  if (!upcoming || !remitTodos || !groups) return null
  return {
    upcoming,
    todos: [...buildRespondTodos(upcoming), ...remitTodos],
    groups,
  }
}
