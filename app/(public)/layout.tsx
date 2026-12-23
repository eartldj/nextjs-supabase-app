import { SiteHeader } from '@/components/site-header'
import { APP_FRAME_CLASS, PAGE_CONTENT_CLASS } from '@/lib/constants/layout'

// 비로그인 공통 레이아웃. 랜딩, 가입·로그인, 초대 미리보기가 사용한다. 모바일 폭의 중앙 열로 보인다.
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className={APP_FRAME_CLASS}>
      <SiteHeader />
      <main className={PAGE_CONTENT_CLASS}>{children}</main>
    </div>
  )
}
