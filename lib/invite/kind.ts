import type { SupabaseClient } from '@supabase/supabase-js'

import { EVENT_RPC } from '@/lib/constants/event-rpc'
import {
  INVITE_KIND,
  INVITE_LOG_MESSAGES,
  type InviteKind,
} from '@/lib/constants/invite'
import type { Database } from '@/lib/supabase/database.types'

// 코드 형식이 같아 모임·이벤트는 DB에 물어야 알 수 있다. 없는 코드면 null.
export async function fetchInviteKind(
  supabase: SupabaseClient<Database>,
  code: string,
): Promise<InviteKind | null> {
  const { data, error } = await supabase.rpc(EVENT_RPC.PREVIEW_INVITE, {
    p_code: code,
  })
  if (error) console.error(INVITE_LOG_MESSAGES.FETCH_KIND, error)
  const kind = data?.[0]?.kind
  return Object.values(INVITE_KIND).find((value) => value === kind) ?? null
}
