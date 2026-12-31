'use client'

import { useSyncExternalStore } from 'react'

import { resolveBaseOrigin, SITE_URL } from '@/lib/url/site-url'

const noopSubscribe = () => () => {}

// 복사할 링크는 절대 주소여야 한다. 기준 주소가 없으면 브라우저에서만 현재 주소를 읽는다.
export function useAbsoluteUrl(path: string): string {
  const origin = useSyncExternalStore(
    noopSubscribe,
    () => resolveBaseOrigin(window.location.origin),
    () => SITE_URL,
  )
  return `${origin}${path}`
}
