'use client'

// 개발 전용 더미 전환 패널. 운영 빌드에서는 아무것도 그리지 않는다.
// 쿠키는 개발 환경에서만 읽히므로 HttpOnly 없이 브라우저에서 바로 쓴다.
import {
  DEV_SWITCH_LABELS,
  DUMMY_COOKIE,
  DUMMY_SCENARIO,
  DUMMY_SCENARIO_LABELS,
  DUMMY_VIEWER,
  DUMMY_VIEWER_LABELS,
  isDevDummyEnabled,
  resolveScenarioKey,
  resolveViewerKey,
} from '@/lib/data/dummy/config'
import { useRouter } from 'next/navigation'
import { useReducer, useSyncExternalStore } from 'react'

function readCookie(name: string): string | undefined {
  const part = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${name}=`))
  return part?.slice(name.length + 1)
}

function writeCookie(name: string, value: string): void {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; samesite=lax`
}

// 쿠키 값은 바뀌어도 구독 알림이 없으므로 구독 함수는 비워 둔다. 바꿀 때 직접 다시 그린다.
function subscribeNone(): () => void {
  return () => {}
}

type CookieSelectProps = {
  label: string
  cookieName: string
  labels: Record<string, string>
  resolve: (value: string | undefined) => string
  fallback: string
}

// 쿠키 값을 읽고, 바꾸면 쿠키를 쓴 뒤 화면을 다시 그린다
function useCookieValue(
  cookieName: string,
  resolve: (value: string | undefined) => string,
  fallback: string,
): [string, (next: string) => void] {
  const router = useRouter()
  const [, rerender] = useReducer((count: number) => count + 1, 0)
  // 서버와 첫 화면은 기본값을 쓰고, 브라우저에서는 쿠키 값을 읽어 불일치를 피한다
  const value = useSyncExternalStore(
    subscribeNone,
    () => resolve(readCookie(cookieName)),
    () => fallback,
  )

  function update(next: string) {
    writeCookie(cookieName, next)
    rerender()
    router.refresh()
  }

  return [value, update]
}

function CookieSelect({
  label,
  cookieName,
  labels,
  resolve,
  fallback,
}: CookieSelectProps) {
  const [value, update] = useCookieValue(cookieName, resolve, fallback)

  return (
    <label className="flex items-center justify-between gap-2">
      {label}
      <select
        className="rounded border bg-background px-2 py-1"
        value={value}
        onChange={(event) => update(event.target.value)}
      >
        {Object.entries(labels).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}

export function DevDataSwitch() {
  if (!isDevDummyEnabled()) return null
  return (
    <details className="border-b px-4 py-2 text-xs">
      <summary className="cursor-pointer font-medium">
        {DEV_SWITCH_LABELS.TITLE}
      </summary>
      <div className="mt-2 flex flex-col gap-2">
        <CookieSelect
          label={DEV_SWITCH_LABELS.VIEWER}
          cookieName={DUMMY_COOKIE.VIEWER}
          labels={DUMMY_VIEWER_LABELS}
          resolve={resolveViewerKey}
          fallback={DUMMY_VIEWER.HOST}
        />
        <CookieSelect
          label={DEV_SWITCH_LABELS.SCENARIO}
          cookieName={DUMMY_COOKIE.SCENARIO}
          labels={DUMMY_SCENARIO_LABELS}
          resolve={resolveScenarioKey}
          fallback={DUMMY_SCENARIO.DEFAULT}
        />
      </div>
    </details>
  )
}
