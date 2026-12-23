import Link from 'next/link'
import { connection } from 'next/server'
import { Button } from './ui/button'
import { createClient } from '@/lib/supabase/server'
import { LogoutButton } from './logout-button'

export async function AuthButton() {
  // 세션은 요청마다 확인해야 한다. connection()으로 요청 시점 값임을 먼저 알려 주지 않으면
  // getClaims 내부의 Date.now()가 프리렌더 중에 실행되어 개발 모드에서 Blocking Route 오류가 난다.
  await connection()
  const supabase = await createClient()

  // getClaims는 쿠키의 토큰 서명만 확인한다. 헤더에는 이메일을 노출하지 않고 설정 화면에서 보여 준다.
  const { data } = await supabase.auth.getClaims()

  const user = data?.claims

  return user ? (
    <LogoutButton />
  ) : (
    <div className="flex gap-2">
      <Button asChild size="sm" variant={'outline'}>
        <Link href="/auth/login">로그인</Link>
      </Button>
      <Button asChild size="sm" variant={'default'}>
        <Link href="/auth/sign-up">회원가입</Link>
      </Button>
    </div>
  )
}
