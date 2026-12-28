import { Suspense } from 'react'

import { InvitePreviewCard } from '@/components/invite/invite-preview-card'
import { LoadingState } from '@/components/loading-state'
import { getRequestContext } from '@/lib/data'

type InvitePageProps = {
  params: Promise<{ code: string }>
}

// 개발 환경에서는 더미 역할 쿠키로 로그인 상태를 정한다. 실제 세션 연결은 Phase 3에서 바뀐다.
async function InviteContent({ params }: InvitePageProps) {
  const { code } = await params
  const { viewerId, repository } = await getRequestContext()
  const preview = await repository.getInvitePreview(viewerId, code)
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
    <div className="w-full px-4 py-6">
      <Suspense fallback={<LoadingState />}>
        <InviteContent params={props.params} />
      </Suspense>
    </div>
  )
}
