// 정지 계정 로그아웃 (docs/DATABASE.md 10.7절). signOutIfSuspended는 proxy에서만 호출하고,
// isSuspended는 브라우저의 use-suspended-guard도 쓴다.
// 데이터 차단은 DB가 맡고, 여기서는 로그아웃과 안내 화면 이동만 한다.
import type { SupabaseClient } from '@supabase/supabase-js'
import type { NextRequest } from 'next/server'

import { AUTH_LOG_MESSAGES } from '@/lib/constants/auth-messages'
import { PROFILE_TABLE } from '@/lib/constants/profile-db'
import {
  AUTH_LOGIN_PATH,
  LOGIN_REASON_PARAM,
  LOGIN_REASON_SUSPENDED,
} from '@/lib/constants/routes'
import { USER_STATUS } from '@/lib/constants/status'
import type { Database } from '@/lib/supabase/database.types'

// POST(Server Action)는 리다이렉트하면 응답이 깨진다. 쓰기는 DB가 거부하므로 화면 이동만 검사한다.
// 안내 화면 자체는 건너뛴다. 로그아웃이 실패해도 리다이렉트가 반복되지 않게 하기 위함이다.
function needsCheck(request: NextRequest): boolean {
  if (request.method !== 'GET') return false
  const { pathname, searchParams } = request.nextUrl
  return !(
    pathname === AUTH_LOGIN_PATH &&
    searchParams.get(LOGIN_REASON_PARAM) === LOGIN_REASON_SUSPENDED
  )
}

// 조회에 실패하면 통과시킨다. 일시 오류로 전원이 로그아웃되지 않게 하며, 데이터는 DB가 계속 막는다
export async function isSuspended(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from(PROFILE_TABLE)
    .select('status')
    .eq('id', userId)
    .maybeSingle()
  if (error) console.error(AUTH_LOG_MESSAGES.STATUS_CHECK_FAILED, error)
  return data?.status === USER_STATUS.SUSPENDED
}

// 정지 계정이면 이 기기에서 로그아웃하고 true를 돌려준다
export async function signOutIfSuspended(
  supabase: SupabaseClient<Database>,
  request: NextRequest,
  userId: string,
): Promise<boolean> {
  if (!needsCheck(request)) return false
  if (!(await isSuspended(supabase, userId))) return false
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) console.error(AUTH_LOG_MESSAGES.SUSPENDED_SIGN_OUT_FAILED, error)
  return true
}
