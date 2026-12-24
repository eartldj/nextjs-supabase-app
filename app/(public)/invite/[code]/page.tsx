import { Suspense } from 'react'

import { InvitePreviewCard } from '@/components/invite-preview-card'
import { LoadingState } from '@/components/loading-state'
import { getRequestContext } from '@/lib/data'

type InvitePageProps = {
  params: Promise<{ code: string }>
}

// 개발 환경에서는 더미 역할 쿠키로 로그인 상태를 정한다. 실제 세션 연결은 Phase 3에서 바뀐다.
async function InviteContent({ params }: InvitePageProps) {
  const { code } = await params
  const { viewerId, repository } = await getRequestContext()
  const preview = await repository.getInvitePreview(code)
  return (
    <InvitePreviewCard
      preview={preview}
      code={code}
      isLoggedIn={viewerId !== null}
    />
  )
}

export default function InvitePreviewPage(props: InvitePageProps) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Suspense fallback={<LoadingState />}>
          <InviteContent params={props.params} />
        </Suspense>
      </div>
    </div>
  )
}
