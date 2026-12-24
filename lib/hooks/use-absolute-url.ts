'use client'

import { useSyncExternalStore } from 'react'

const noopSubscribe = () => () => {}

// 복사할 링크는 절대 주소여야 하므로 브라우저에서만 현재 주소를 읽는다 (서버에서는 빈 값).
export function useAbsoluteUrl(path: string): string {
  const origin = useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => '',
  )
  return `${origin}${path}`
}
