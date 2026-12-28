import type { SupabaseClient } from '@supabase/supabase-js'

import { GROUP_LOG_MESSAGES, GROUP_RPC } from '@/lib/constants/group-rpc'
import { buildGroupPath, parseInviteCode } from '@/lib/constants/routes'
import type { Database } from '@/lib/supabase/database.types'

// 로그인·메일 확인 직후의 이동 경로. 모임 초대에서 온 경우 바로 가입하고 모임 상세로 보낸다.
// 초대 경로가 아니거나 가입에 실패하면 원래 경로를 그대로 돌려준다.
export async function resolveInviteDestination(
  supabase: SupabaseClient<Database>,
  nextPath: string,
): Promise<string> {
  const code = parseInviteCode(nextPath)
  if (!code) return nextPath
  const { data: groupId, error } = await supabase.rpc(GROUP_RPC.JOIN, {
    p_code: code,
  })
  if (error || !groupId) {
    console.error(GROUP_LOG_MESSAGES.JOIN_FAILED, error)
    return nextPath
  }
  return buildGroupPath(groupId)
}
