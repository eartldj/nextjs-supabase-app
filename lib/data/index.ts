// 화면이 쓰는 데이터 진입점. 요청마다 역할과 시나리오를 정하고 저장소를 돌려준다.
import { cookies } from 'next/headers'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { hasEnvVars } from '@/lib/utils'
import {
  DUMMY_COOKIE,
  DUMMY_SCENARIO,
  DUMMY_VIEWER,
  DUMMY_VIEWER_ID,
  isDevDummyEnabled,
  resolveScenarioKey,
  resolveViewerKey,
} from './dummy/config'
import { createDummyRepository } from './dummy/repository'
import type { DataRepository } from './repository'
import { createSupabaseRepository } from './supabase/repository'

export type RequestContext = {
  viewerId: string | null
  repository: DataRepository
}

// 실제 세션의 사용자 ID. 인증 판단은 getSession이 아니라 getClaims를 쓴다.
async function readViewerId(): Promise<string | null> {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  return data?.claims.sub ?? null
}

// 실제 로그인 기준 컨텍스트. 아직 실데이터로 바꾸지 않은 메서드는 빈 더미 데이터를 쓴다
// (더미 초대 코드 같은 값이 운영에 노출되지 않도록).
async function createRealContext(): Promise<RequestContext> {
  const emptyDummy = createDummyRepository(undefined, DUMMY_SCENARIO.EMPTY)
  if (!hasEnvVars) return { viewerId: null, repository: emptyDummy }
  return {
    viewerId: await readViewerId(),
    repository: createSupabaseRepository(emptyDummy),
  }
}

async function createDummyContext(
  store: Awaited<ReturnType<typeof cookies>>,
): Promise<RequestContext> {
  const viewerKey = resolveViewerKey(store.get(DUMMY_COOKIE.VIEWER)?.value)
  const scenario = resolveScenarioKey(store.get(DUMMY_COOKIE.SCENARIO)?.value)
  return {
    viewerId: DUMMY_VIEWER_ID[viewerKey],
    repository: createDummyRepository(() => new Date(), scenario),
  }
}

// 개발 환경에서는 더미 역할 쿠키를 읽고, '실제 로그인'을 고르면 실제 세션과 DB를 쓴다.
// 운영에서는 항상 실제 세션이다.
export async function getRequestContext(): Promise<RequestContext> {
  // 저장소는 생성 시점의 new Date()를 쓴다. 정적 렌더링 중에 만들면 시각이 굳으므로 요청이 올 때까지 기다린다.
  await connection()
  if (!isDevDummyEnabled()) return createRealContext()
  const store = await cookies()
  if (store.get(DUMMY_COOKIE.VIEWER)?.value === DUMMY_VIEWER.REAL) {
    return createRealContext()
  }
  return createDummyContext(store)
}
