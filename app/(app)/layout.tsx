import { BottomNav } from '@/components/bottom-nav'
import { SiteHeader } from '@/components/site-header'
import {
  APP_FRAME_CLASS,
  PAGE_CONTENT_WITH_BOTTOM_NAV_CLASS,
} from '@/lib/constants/layout'
import { Suspense } from 'react'

// 로그인 후 공통 레이아웃. 상단 헤더와 하단 고정 메뉴를 둔다. 인증 검사는 proxy가 맡는다.
// usePathname은 동적 경로를 프리렌더할 때 Suspense 경계가 필요하므로 메뉴를 감싼다.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={APP_FRAME_CLASS}>
      <SiteHeader />
      <main className={PAGE_CONTENT_WITH_BOTTOM_NAV_CLASS}>{children}</main>
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
    </div>
  )
}
