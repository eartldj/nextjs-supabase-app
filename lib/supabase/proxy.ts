import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { signOutIfSuspended } from '../auth/suspended'
import {
  AUTH_LOGIN_PATH,
  LOGIN_REASON_PARAM,
  LOGIN_REASON_SUSPENDED,
  PUBLIC_PATH_PREFIXES,
} from '../constants/routes'
import { hasEnvVars } from '../utils'
import type { Database } from './database.types'

// 세션 갱신으로 쿠키가 바뀌면 응답을 새로 만들므로, 최신 응답은 getResponse로 꺼낸다.
// With Fluid compute, don't put this client in a global environment
// variable. Always create a new one on each request.
function createProxyClient(request: NextRequest) {
  let response = NextResponse.next({ request })
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          )
        },
      },
    },
  )
  return { supabase, getResponse: () => response }
}

// 공개 경로 목록은 lib/constants/routes.ts에서 관리한다. 새 공개 페이지를 추가하면 그 목록을 고친다.
function isPublicPath(pathname: string): boolean {
  return (
    pathname === '/' ||
    PUBLIC_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  )
}

// 새 응답을 만들 때는 갱신된 쿠키를 옮겨야 브라우저와 서버의 세션이 어긋나지 않는다
function redirectToLogin(
  request: NextRequest,
  from: NextResponse,
  reason?: string,
): NextResponse {
  const url = request.nextUrl.clone()
  url.pathname = AUTH_LOGIN_PATH
  if (reason) url.searchParams.set(LOGIN_REASON_PARAM, reason)
  const redirect = NextResponse.redirect(url)
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
  return redirect
}

export async function updateSession(request: NextRequest) {
  // If the env vars are not set, skip proxy check.
  if (!hasEnvVars) return NextResponse.next({ request })
  const { supabase, getResponse } = createProxyClient(request)

  // Do not run code between createServerClient and supabase.auth.getClaims().
  // If you remove getClaims(), users may be randomly logged out.
  const { data } = await supabase.auth.getClaims()
  const user = data?.claims

  if (user && (await signOutIfSuspended(supabase, request, user.sub))) {
    return redirectToLogin(request, getResponse(), LOGIN_REASON_SUSPENDED)
  }
  if (!user && !isPublicPath(request.nextUrl.pathname)) {
    return redirectToLogin(request, getResponse())
  }
  // 응답을 그대로 돌려줘야 갱신된 쿠키가 브라우저에 전달된다
  return getResponse()
}
