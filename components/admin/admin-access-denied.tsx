'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { AccessDenied } from '@/components/access-denied'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { ADMIN_DENIED_REDIRECT_MS } from '@/lib/constants/admin-nav'
import { HOME_PATH } from '@/lib/constants/routes'

// 관리자 화면의 접근 불가 안내. 안내를 읽을 시간을 둔 뒤 내 홈으로 보낸다.
// 데이터 차단은 DB 함수가 이미 끝냈고 여기서는 이동만 맡는다.
export function AdminAccessDenied() {
  const router = useRouter()

  useEffect(() => {
    const timer = setTimeout(
      () => router.replace(HOME_PATH),
      ADMIN_DENIED_REDIRECT_MS,
    )
    return () => clearTimeout(timer)
  }, [router])

  return (
    <div className="flex flex-col gap-3">
      <AccessDenied />
      <p role="status" className="text-center text-sm text-muted-foreground">
        {ADMIN_MESSAGES.DENIED_REDIRECT}
      </p>
    </div>
  )
}
