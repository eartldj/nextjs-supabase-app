'use client'

import type { ComponentProps, ReactNode } from 'react'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

const DEFAULT_LABEL = '로그아웃'

type LogoutButtonProps = Pick<
  ComponentProps<typeof Button>,
  'size' | 'variant' | 'className'
> & {
  // 아이콘 등 버튼 안의 내용. 없으면 기본 문구를 쓴다
  children?: ReactNode
}

export function LogoutButton({
  size = 'sm',
  variant = 'outline',
  className,
  children,
}: LogoutButtonProps) {
  const logout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    // 헤더의 인증 상태는 서버 컴포넌트에서 읽으므로 전체 이동으로 다시 그린다.
    // 클라이언트 이동과 refresh를 함께 쓰면 RSC 요청이 404가 된다.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- 세션 종료 후 전체 새로고침이 필요하다
    window.location.assign('/auth/login')
  }

  return (
    <Button
      size={size}
      variant={variant}
      className={className}
      onClick={logout}
    >
      {children ?? DEFAULT_LABEL}
    </Button>
  )
}
