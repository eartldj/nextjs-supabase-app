import type { Metadata } from 'next'
import { Suspense } from 'react'

import { BottomNav } from '@/components/bottom-nav'
import { DevDataSwitch } from '@/components/dev-data-switch'
import { RootDocument } from '@/components/root-document'
import {
  APP_FRAME_CLASS,
  PAGE_CONTENT_WITH_BOTTOM_NAV_CLASS,
} from '@/lib/constants/layout'
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/constants/site'

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : 'http://localhost:3000'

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
