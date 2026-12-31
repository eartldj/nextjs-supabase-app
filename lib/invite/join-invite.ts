import type { SupabaseClient } from '@supabase/supabase-js'

import { EVENT_LOG_MESSAGES, EVENT_RPC } from '@/lib/constants/event-rpc'
import { GROUP_LOG_MESSAGES, GROUP_RPC } from '@/lib/constants/group-rpc'
import { INVITE_KIND } from '@/lib/constants/invite'
import {
  buildEventPath,
  buildGroupPath,
  parseInviteCode,
} from '@/lib/constants/routes'
import { toLogReason } from '@/lib/supabase/to-log-reason'
import { fetchInviteKind } from '@/lib/invite/kind'
import type { Database } from '@/lib/supabase/database.types'

const JOIN_TARGETS = {
  [INVITE_KIND.GROUP]: {
    rpc: GROUP_RPC.JOIN,
    logMessage: GROUP_LOG_MESSAGES.JOIN_FAILED,
    buildPath: buildGroupPath,
  },
  [INVITE_KIND.EVENT]: {
    rpc: EVENT_RPC.JOIN,
    logMessage: EVENT_LOG_MESSAGES.JOIN_FAILED,
    buildPath: buildEventPath,
  },
}

// 로그인·메일 확인 직후의 이동 경로. 초대에서 온 경우 바로 참여하고 상세로 보낸다.
// 초대 경로가 아니거나 참여에 실패하면 원래 경로를 그대로 돌려준다.
export async function resolveInviteDestination(
  supabase: SupabaseClient<Database>,
  nextPath: string,
): Promise<string> {
  const code = parseInviteCode(nextPath)
  if (!code) return nextPath
  const kind = await fetchInviteKind(supabase, code)
  if (!kind) return nextPath
  const target = JOIN_TARGETS[kind]
  const { data: id, error } = await supabase.rpc(target.rpc, { p_code: code })
  if (error || !id) {
    console.error(target.logMessage, toLogReason(error))
    return nextPath
  }
  return target.buildPath(id)
}
