import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import { BottomNav } from '@/components/bottom-nav'
import { DevDataSwitch } from '@/components/dev-data-switch'
import { SiteHeader } from '@/components/site-header'
import {
  APP_FRAME_CLASS,
  PAGE_CONTENT_WITH_BOTTOM_NAV_CLASS,
} from '@/lib/constants/layout'
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/constants/site'
import { Suspense } from 'react'
import './globals.css'

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
}

const geistSans = Geist({
  variable: '--font-geist-sans',
  display: 'swap',
  subsets: ['latin'],
})

// 모든 화면이 하나의 프레임을 공유한다. 공개·로그인 후 레이아웃을 따로 두면
// 클라이언트 이동 때 이전 화면의 헤더가 DOM에 남으므로 레이아웃은 하나만 둔다.
// 하단 메뉴는 공개 경로에서 숨긴다 (components/bottom-nav.tsx).
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className={`${geistSans.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className={APP_FRAME_CLASS}>
            <DevDataSwitch />
            <SiteHeader />
            <main className={PAGE_CONTENT_WITH_BOTTOM_NAV_CLASS}>
              {children}
            </main>
            <Suspense fallback={null}>
              <BottomNav />
            </Suspense>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
