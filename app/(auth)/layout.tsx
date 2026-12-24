import type { Metadata } from 'next'

import { RootDocument } from '@/components/root-document'
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/constants/site'

export const metadata: Metadata = {
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
}

// 로그인·가입 화면 레이아웃. 모바일 프레임과 상단 헤더 없이 전체 화면을 쓴다.
export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <RootDocument>
      <main className="flex min-h-svh w-full flex-col">{children}</main>
    </RootDocument>
  )
}
