'use client'

import { useState, type ComponentProps, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { LANDING_PATH } from '@/lib/constants/routes'
import { SETTINGS_MESSAGES } from '@/lib/constants/settings-messages'
import { createClient } from '@/lib/supabase/client'

type LogoutButtonProps = Pick<
  ComponentProps<typeof Button>,
  'size' | 'variant' | 'className'
> & {
  // 아이콘 등 버튼 안의 내용. 없으면 기본 문구를 쓴다
  children?: ReactNode
}

function useLogout() {
  const [isPending, setIsPending] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)

  const logout = async () => {
    setIsPending(true)
    setHasFailed(false)
    const { error } = await createClient().auth.signOut()
    // 서버가 세션을 폐기하지 못하면 로그인 상태가 남으므로 이동하지 않는다
    if (error) {
      console.error(SETTINGS_MESSAGES.LOGOUT_FAILED, error)
      setHasFailed(true)
      setIsPending(false)
      return
    }
    // 이전 사용자의 화면이 남지 않도록 전체 새로고침으로 이동한다.
    // 클라이언트 이동과 refresh를 함께 쓰면 RSC 요청이 404가 된다.
    window.location.assign(LANDING_PATH)
  }

  return { isPending, hasFailed, logout }
}

export function LogoutButton({
  size = 'sm',
  variant = 'outline',
  className,
  children,
}: LogoutButtonProps) {
  const { isPending, hasFailed, logout } = useLogout()

  return (
    <>
      <Button
        size={size}
        variant={variant}
        className={className}
        disabled={isPending}
        onClick={logout}
      >
        {children ?? SETTINGS_MESSAGES.LOGOUT}
      </Button>
      {hasFailed && (
        <p role="alert" className="text-sm text-red-500">
          {SETTINGS_MESSAGES.LOGOUT_FAILED}
        </p>
      )}
    </>
  )
}
