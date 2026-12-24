import { Suspense } from 'react'

import { LoadingState } from '@/components/loading-state'
import { SignUpForm } from '@/components/sign-up-form'
import { readNextParam } from '@/lib/auth/next-path'

type AuthPageProps = {
  searchParams: Promise<{ next?: string | string[] }>
}

// searchParams는 요청 시점에만 읽히므로 Suspense 안에서 읽는다 (cacheComponents 설정).
async function SignUpContent({ searchParams }: AuthPageProps) {
  const { next } = await searchParams
  return <SignUpForm nextPath={readNextParam(next)} />
}

export default function Page(props: AuthPageProps) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Suspense fallback={<LoadingState />}>
          <SignUpContent searchParams={props.searchParams} />
        </Suspense>
      </div>
    </div>
  )
}
