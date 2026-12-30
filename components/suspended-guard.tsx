'use client'

import { useSuspendedGuard } from '@/lib/hooks/use-suspended-guard'

// 화면에는 아무것도 그리지 않는다. 루트 레이아웃에 두어 모든 화면에 적용한다.
export function SuspendedGuard() {
  useSuspendedGuard()
  return null
}
