import type { Metadata } from 'next'
import { Suspense } from 'react'

import { BottomNav } from '@/components/bottom-nav'
import { DevDataSwitch } from '@/components/dev-data-switch'
import { RootDocument } from '@/components/root-document'
import {
  APP_FRAME_CLASS,
  PAGE_CONTENT_WITH_BOTTOM_NAV_CLASS,
} from '@/lib/constants/layout'
import {
  LOCAL_SITE_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
} from '@/lib/constants/site'
import { SITE_URL } from '@/lib/url/site-url'

// VERCEL_URL은 배포마다 바뀌므로 운영 도메인 변수를 쓴다
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : LOCAL_SITE_URL
const defaultUrl = SITE_URL || vercelUrl

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
}

// 모바일 화면 레이아웃. 공개·로그인 후 화면이 이 프레임을 함께 쓴다.
// 하단 메뉴는 공개 경로에서 숨긴다 (components/bottom-nav.tsx).
export default function MainLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <RootDocument>
      <div className={APP_FRAME_CLASS}>
        <DevDataSwitch />
        <main className={PAGE_CONTENT_WITH_BOTTOM_NAV_CLASS}>{children}</main>
        <Suspense fallback={null}>
          <BottomNav />
        </Suspense>
      </div>
    </RootDocument>
  )
}
