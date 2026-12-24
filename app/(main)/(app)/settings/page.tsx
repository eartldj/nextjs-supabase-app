import { Suspense } from 'react'

import { LoadingState } from '@/components/loading-state'
import { SettingsContent } from '@/components/settings/settings-content'

// 테마 전환은 하단 메뉴 대신 설정 화면에 둔다.
export default function SettingsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <SettingsContent />
    </Suspense>
  )
}
