import { createClient } from '@/lib/supabase/server'

// 로그인한 사용자만 쓰는 액션이라 세션이 없으면 거절한다 (DB 함수도 한 번 더 검사한다)
export async function createSignedInClient() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  return data ? supabase : null
}
