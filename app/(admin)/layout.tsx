import type { Metadata } from 'next'
import { Suspense } from 'react'

import { AdminFrame } from '@/components/admin/admin-frame'
import { LoadingState } from '@/components/loading-state'
import { RootDocument } from '@/components/root-document'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'

export const metadata: Metadata = {
  title: ADMIN_MESSAGES.SITE_TITLE,
  robots: { index: false, follow: false },
}

// 관리자 화면 레이아웃. 모바일 프레임을 쓰지 않고 전체 화면을 쓴다.
export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <RootDocument>
      <Suspense fallback={<LoadingState />}>
        <AdminFrame>{children}</AdminFrame>
      </Suspense>
    </RootDocument>
  )
}
