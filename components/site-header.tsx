import { AuthButton } from '@/components/auth-button'
import { EnvVarWarning } from '@/components/env-var-warning'
import { HEADER_HEIGHT_CLASS } from '@/lib/constants/layout'
import { SITE_NAME } from '@/lib/constants/site'
import { hasEnvVars } from '@/lib/utils'
import Link from 'next/link'
import { Suspense } from 'react'

const AUTH_BUTTON_FALLBACK_CLASS = 'h-8 w-24'

// 환경 변수가 없으면 경고를, 있으면 인증 버튼을 보여준다. 인증 상태는 Suspense 안에서 읽는다.
function HeaderAuthSlot() {
  if (!hasEnvVars) {
    return <EnvVarWarning />
  }
  return (
    <Suspense
      fallback={<div className={AUTH_BUTTON_FALLBACK_CLASS} aria-hidden />}
    >
      <AuthButton />
    </Suspense>
  )
}

// 모바일 상단 헤더. 서비스명과 인증 버튼만 둔다. 주요 메뉴는 하단 메뉴에 있다.
export function SiteHeader() {
  return (
    <header
      className={`sticky top-0 z-30 flex w-full items-center justify-between border-b bg-background px-4 ${HEADER_HEIGHT_CLASS}`}
    >
      <Link href="/" className="truncate text-base font-bold">
        {SITE_NAME}
      </Link>
      <HeaderAuthSlot />
    </header>
  )
}
