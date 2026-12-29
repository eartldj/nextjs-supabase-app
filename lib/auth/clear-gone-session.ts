import { isAuthSessionMissingError } from '@supabase/supabase-js'

import type { createClient } from '@/lib/supabase/server'

const USER_NOT_FOUND_CODE = 'user_not_found'

type ServerClient = Awaited<ReturnType<typeof createClient>>

// getClaims는 토큰 서명만 보므로 삭제된 계정도 만료 전까지 로그인으로 보인다.
// 인증 서버에 확인해 계정이나 세션이 사라졌으면 쿠키를 지우고 true를 돌려준다.
export async function clearGoneSession(
  supabase: ServerClient,
): Promise<boolean> {
  const { error } = await supabase.auth.getUser()
  if (!error) return false
  const isGone =
    isAuthSessionMissingError(error) || error.code === USER_NOT_FOUND_CODE
  if (!isGone) return false
  await supabase.auth.signOut({ scope: 'local' })
  return true
}
