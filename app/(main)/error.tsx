'use client'

import { useEffect } from 'react'

import { ErrorState } from '@/components/error-state'
import { RENDER_LOG_MESSAGE } from '@/lib/constants/ui-messages'

// 화면을 그리다 실패하면 기본 영어 오류 화면 대신 안내와 재시도를 보여 준다
export default function MainError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error(RENDER_LOG_MESSAGE, error)
  }, [error])

  return <ErrorState onRetry={retry} />
}
