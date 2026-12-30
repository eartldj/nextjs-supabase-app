// 관리자 화면 조회. 관리자 여부는 DB 함수가 판단하며, 거부(forbidden)만 null로 바꾼다.
// 그 밖의 오류는 던져서 "권한 없음"이나 "0건"으로 보이지 않게 한다.
import {
  ADMIN_ERROR_FORBIDDEN,
  ADMIN_LOG_MESSAGES,
  ADMIN_PAGE_SIZE,
  ADMIN_RECENT_LIMIT,
  ADMIN_RPC,
} from '@/lib/constants/admin-db'
import { USER_ROLE, type UserRole } from '@/lib/constants/role'
import type {
  AdminDashboard,
  AdminEventRow,
  AdminStats,
  AdminUserRow,
  DataRepository,
} from '@/lib/data/repository'
import { createClient } from '@/lib/supabase/server'
import {
  toAdminCards,
  toAdminEventRow,
  toAdminStats,
  toAdminUserRow,
} from './admin-rows'

type ServerClient = Awaited<ReturnType<typeof createClient>>

type RpcResult<T> = {
  data: T | null
  error: { message: string } | null
}

function unwrap<T>(result: RpcResult<T>, logMessage: string): T | null {
  const { data, error } = result
  if (!error) return data
  if (error.message === ADMIN_ERROR_FORBIDDEN) return null
  console.error(logMessage, error)
  throw new Error(logMessage, { cause: error })
}

// 화면의 검색·필터가 전체 목록을 전제로 하므로 마지막 페이지까지 읽는다
async function fetchAllPages<T>(
  fetchPage: (offset: number) => Promise<T[] | null>,
): Promise<T[] | null> {
  const rows: T[] = []
  for (let offset = 0; ; offset += ADMIN_PAGE_SIZE) {
    const page = await fetchPage(offset)
    if (!page) return null
    rows.push(...page)
    if (page.length < ADMIN_PAGE_SIZE) return rows
  }
}

async function fetchEvents(
  supabase: ServerClient,
  limit: number,
  offset: number,
): Promise<AdminEventRow[] | null> {
  const result = await supabase.rpc(ADMIN_RPC.LIST_EVENTS, {
    p_limit: limit,
    p_offset: offset,
  })
  const rows = unwrap(result, ADMIN_LOG_MESSAGES.FETCH_EVENTS)
  return rows ? rows.map(toAdminEventRow) : null
}

async function fetchUsers(
  supabase: ServerClient,
  limit: number,
  offset: number,
): Promise<AdminUserRow[] | null> {
  const result = await supabase.rpc(ADMIN_RPC.LIST_USERS, {
    p_limit: limit,
    p_offset: offset,
  })
  const rows = unwrap(result, ADMIN_LOG_MESSAGES.FETCH_USERS)
  return rows ? rows.map(toAdminUserRow) : null
}

// 메뉴 표시용이므로 확인에 실패하면 화면 전체를 깨뜨리지 않고 역할 없음으로 본다
async function getViewerRole(
  viewerId: string | null,
): Promise<UserRole | null> {
  if (viewerId === null) return null
  const supabase = await createClient()
  const { data, error } = await supabase.rpc(ADMIN_RPC.IS_ADMIN)
  if (error) {
    console.error(ADMIN_LOG_MESSAGES.CHECK_ROLE, error)
    return null
  }
  return data ? USER_ROLE.ADMIN : USER_ROLE.USER
}

async function getAdminDashboard(
  viewerId: string | null,
): Promise<AdminDashboard | null> {
  if (viewerId === null) return null
  const supabase = await createClient()
  const [result, recentEvents, recentUsers] = await Promise.all([
    supabase.rpc(ADMIN_RPC.GET_DASHBOARD),
    fetchEvents(supabase, ADMIN_RECENT_LIMIT, 0),
    fetchUsers(supabase, ADMIN_RECENT_LIMIT, 0),
  ])
  const rows = unwrap(result, ADMIN_LOG_MESSAGES.FETCH_DASHBOARD)
  if (!rows || !recentEvents || !recentUsers) return null
  if (!rows[0]) throw new Error(ADMIN_LOG_MESSAGES.EMPTY_RESULT)
  return { cards: toAdminCards(rows[0]), recentEvents, recentUsers }
}

async function listAdminEvents(
  viewerId: string | null,
): Promise<AdminEventRow[] | null> {
  if (viewerId === null) return null
  const supabase = await createClient()
  return fetchAllPages((offset) =>
    fetchEvents(supabase, ADMIN_PAGE_SIZE, offset),
  )
}

async function listAdminUsers(
  viewerId: string | null,
): Promise<AdminUserRow[] | null> {
  if (viewerId === null) return null
  const supabase = await createClient()
  return fetchAllPages((offset) =>
    fetchUsers(supabase, ADMIN_PAGE_SIZE, offset),
  )
}

async function getAdminStats(
  viewerId: string | null,
): Promise<AdminStats | null> {
  if (viewerId === null) return null
  const supabase = await createClient()
  const result = await supabase.rpc(ADMIN_RPC.GET_STATS)
  const rows = unwrap(result, ADMIN_LOG_MESSAGES.FETCH_STATS)
  if (!rows) return null
  if (!rows[0]) throw new Error(ADMIN_LOG_MESSAGES.EMPTY_RESULT)
  return toAdminStats(rows[0])
}

export const adminRepository: Pick<
  DataRepository,
  | 'getViewerRole'
  | 'getAdminDashboard'
  | 'listAdminEvents'
  | 'listAdminUsers'
  | 'getAdminStats'
> = {
  getViewerRole,
  getAdminDashboard,
  listAdminEvents,
  listAdminUsers,
  getAdminStats,
}
