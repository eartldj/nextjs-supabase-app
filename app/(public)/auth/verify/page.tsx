import { Suspense } from 'react'

import { LoadingState } from '@/components/loading-state'
import { VerifyCodeForm } from '@/components/verify-code-form'
import { toSafeNextPath } from '@/lib/auth/next-path'

type VerifyCodePageProps = {
  searchParams: Promise<{ next?: string | string[] }>
}

// searchParams는 요청 시점에만 읽히므로 Suspense 안에서 읽는다 (cacheComponents 설정).
async function VerifyCodeContent({ searchParams }: VerifyCodePageProps) {
  const { next } = await searchParams
  const nextValue = Array.isArray(next) ? next[0] : next
  return <VerifyCodeForm nextPath={toSafeNextPath(nextValue)} />
}

export default function VerifyCodePage(props: VerifyCodePageProps) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Suspense fallback={<LoadingState />}>
          <VerifyCodeContent searchParams={props.searchParams} />
        </Suspense>
      </div>
    </div>
  )
}
