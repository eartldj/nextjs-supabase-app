import { createClient } from '@/lib/supabase/server'
import { toSafeNextPath } from '@/lib/auth/next-path'
import { buildAuthHref } from '@/lib/constants/routes'
import { resolveInviteDestination } from '@/lib/invite/join-invite'
import { type EmailOtpType } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { type NextRequest } from 'next/server'

const ERROR_PATH = '/auth/error'

// 기본 메일 링크는 code(PKCE), 메일 템플릿을 바꾼 경우는 token_hash로 온다. 둘 다 처리한다.
async function confirmFromParams(
  supabase: Awaited<ReturnType<typeof createClient>>,
  searchParams: URLSearchParams,
) {
  const code = searchParams.get('code')
  if (code) return supabase.auth.exchangeCodeForSession(code)

  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  if (tokenHash && type) {
    return supabase.auth.verifyOtp({ type, token_hash: tokenHash })
  }
  return null
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const next = toSafeNextPath(searchParams.get('next'))

  const supabase = await createClient()
  const result = await confirmFromParams(supabase, searchParams)
  // 초대에서 가입한 사람은 확인 직후 참여하고 상세로 보낸다
  if (result && !result.error) {
    redirect(await resolveInviteDestination(supabase, next))
  }

  // 오류 원문은 URL에 싣지 않고 콘솔에만 남긴다. 복귀 경로·오류 코드 정리는 Task 014(보류)에서 다룬다.
  console.error('메일 확인 링크 처리에 실패했습니다', result?.error)
  // 다른 브라우저에서 링크를 열면 여기로 온다. 로그인 후 초대로 돌아갈 수 있게 경로를 남긴다
  redirect(buildAuthHref(ERROR_PATH, next))
}
