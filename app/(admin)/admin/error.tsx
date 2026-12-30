'use client'

import { useEffect } from 'react'

import { ErrorState } from '@/components/error-state'
import { ADMIN_LOG_MESSAGES } from '@/lib/constants/admin-db'

// 관리자 조회가 실패하면 "권한 없음"이나 빈 목록 대신 오류와 재시도를 보여 준다
export default function AdminError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error(ADMIN_LOG_MESSAGES.RENDER, error)
  }, [error])

  return <ErrorState onRetry={retry} />
}
