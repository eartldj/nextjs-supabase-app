// Supabase 데이터 구현. 모임 상세만 실데이터이고, 나머지는 Task 016 이후 기능별로 바꾼다.
// 권한은 RLS와 DB 함수가 판단한다. 여기서는 조회 결과를 화면 타입으로 옮기기만 한다.
import {
  GROUP_COLUMNS,
  GROUP_EVENT_COLUMNS,
  GROUP_LOG_MESSAGES,
  GROUP_RPC,
  GROUP_TABLE,
} from '@/lib/constants/group-rpc'
import { EVENT_STATUS, type EventStatus } from '@/lib/constants/status'
import { isUpcoming } from '@/lib/data/derive'
import type {
  DataRepository,
  GroupDetail,
  GroupEventItem,
  GroupInviteDetail,
  GroupMemberView,
} from '@/lib/data/repository'
import { createClient } from '@/lib/supabase/server'

type ServerClient = Awaited<ReturnType<typeof createClient>>

function toEventStatus(value: string): EventStatus {
  return value === EVENT_STATUS.CANCELLED
    ? EVENT_STATUS.CANCELLED
    : EVENT_STATUS.SCHEDULED
}

// RLS가 비멤버의 조회를 0건으로 막으므로, 행이 없으면 접근 불가로 본다
async function fetchGroup(supabase: ServerClient, groupId: string) {
  const { data, error } = await supabase
    .from(GROUP_TABLE.GROUPS)
    .select(GROUP_COLUMNS)
    .eq('id', groupId)
    .maybeSingle()
  if (error) console.error(GROUP_LOG_MESSAGES.FETCH_GROUP, error)
  return data
}

async function fetchMembers(
  supabase: ServerClient,
  groupId: string,
): Promise<GroupMemberView[] | null> {
  const { data, error } = await supabase.rpc(GROUP_RPC.LIST_MEMBERS, {
    p_group_id: groupId,
  })
  if (error) {
    console.error(GROUP_LOG_MESSAGES.FETCH_MEMBERS, error)
    return null
  }
  return data.map((row) => ({
    userId: row.user_id,
    displayName: row.display_name,
    isOwner: row.is_owner,
  }))
}

async function fetchGroupEvents(
  supabase: ServerClient,
  groupId: string,
): Promise<GroupEventItem[] | null> {
  const { data, error } = await supabase
    .from(GROUP_TABLE.EVENTS)
    .select(GROUP_EVENT_COLUMNS)
    .eq('group_id', groupId)
    .order('starts_at', { ascending: true })
  if (error) {
    console.error(GROUP_LOG_MESSAGES.FETCH_EVENTS, error)
    return null
  }
  return data.map((row) => ({ ...row, status: toEventStatus(row.status) }))
}

async function fetchInviteCode(
  supabase: ServerClient,
  groupId: string,
): Promise<string | null> {
  const { data, error } = await supabase.rpc(GROUP_RPC.GET_INVITE_CODE, {
    p_group_id: groupId,
  })
  if (error) console.error(GROUP_LOG_MESSAGES.FETCH_INVITE_CODE, error)
  return error ? null : data
}

async function getGroupDetail(
  viewerId: string | null,
  groupId: string,
): Promise<GroupDetail | null> {
  if (viewerId === null) return null
  const supabase = await createClient()
  const group = await fetchGroup(supabase, groupId)
  if (!group) return null

  const isOwner = group.owner_id === viewerId
  const [members, events, inviteCode] = await Promise.all([
    fetchMembers(supabase, groupId),
    fetchGroupEvents(supabase, groupId),
    isOwner ? fetchInviteCode(supabase, groupId) : null,
  ])
  if (!members || !events) return null

  const now = new Date()
  return {
    group,
    isOwner,
    inviteCode,
    members,
    upcomingEvents: events.filter((e) => isUpcoming(e.starts_at, now)),
    pastEvents: events.filter((e) => !isUpcoming(e.starts_at, now)).reverse(),
  }
}

// 모임 초대 코드가 유효한지만 확인한다. 이벤트 초대는 Task 017 전까지 넘겨받은 저장소가 처리한다.
async function isGroupInviteCode(inviteCode: string): Promise<boolean> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc(GROUP_RPC.CHECK_INVITE_CODE, {
    p_code: inviteCode,
  })
  if (error) console.error(GROUP_LOG_MESSAGES.CHECK_INVITE_FAILED, error)
  return error ? false : data
}

// 로그인 사용자만 호출한다. 실패해도 가입은 할 수 있도록 null을 돌려준다.
async function fetchGroupInviteDetail(
  inviteCode: string,
): Promise<GroupInviteDetail | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc(GROUP_RPC.GET_INVITE_DETAIL, {
    p_code: inviteCode,
  })
  if (error) console.error(GROUP_LOG_MESSAGES.FETCH_INVITE_DETAIL, error)
  const row = data?.[0]
  if (!row) return null
  return {
    name: row.name,
    description: row.description,
    imageUrl: row.image_url,
    participantCount: row.member_count,
    hostName: row.owner_name,
    hostAvatarUrl: row.owner_avatar_url,
  }
}

// 아직 실데이터로 바꾸지 않은 메서드는 넘겨받은 저장소(더미)가 처리한다
export function createSupabaseRepository(
  fallback: DataRepository,
): DataRepository {
  return {
    ...fallback,
    getGroupDetail,
    async getInvitePreview(viewerId, inviteCode) {
      if (!(await isGroupInviteCode(inviteCode))) {
        return fallback.getInvitePreview(viewerId, inviteCode)
      }
      const detail =
        viewerId === null ? null : await fetchGroupInviteDetail(inviteCode)
      return { kind: 'group', detail }
    },
  }
}
