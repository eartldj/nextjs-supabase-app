import { Geist } from 'next/font/google'
import { ThemeProvider } from 'next-themes'

import '@/app/globals.css'
import { SuspendedGuard } from '@/components/suspended-guard'

// 두 루트 레이아웃(모바일 화면, 관리자 화면)이 함께 쓰는 문서 골격.
// 루트 레이아웃이 여러 개이므로 <html>과 <body>, 테마 설정을 여기서 한 번만 정한다.
const geistSans = Geist({
  variable: '--font-geist-sans',
  display: 'swap',
  subsets: ['latin'],
})

export function RootDocument({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className={`${geistSans.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SuspendedGuard />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
