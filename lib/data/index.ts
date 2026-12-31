// 화면이 쓰는 데이터 진입점. 요청마다 역할과 시나리오를 정하고 저장소를 돌려준다.
import { cookies } from 'next/headers'
import { connection } from 'next/server'
import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { hasEnvVars } from '@/lib/utils'
import {
  DUMMY_COOKIE,
  DUMMY_SCENARIO,
  DUMMY_VIEWER,
  DUMMY_VIEWER_ID,
  isDevDummyEnabled,
  type DummyViewerKey,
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

function createDummyContext(
  viewerKey: DummyViewerKey,
  scenarioValue: string | undefined,
): RequestContext {
  return {
    viewerId: DUMMY_VIEWER_ID[viewerKey],
    repository: createDummyRepository(
      () => new Date(),
      resolveScenarioKey(scenarioValue),
    ),
  }
}

// 개발 환경에서도 더미 역할을 직접 고르지 않으면 실제 세션과 DB를 쓴다.
// 모임 만들기 같은 쓰기는 항상 실제 DB에 저장되므로 읽기도 같은 곳에서 해야 결과가 맞는다.
// 운영에서는 항상 실제 세션이다.
async function createRequestContext(): Promise<RequestContext> {
  // 저장소는 생성 시점의 new Date()를 쓴다. 정적 렌더링 중에 만들면 시각이 굳으므로 요청이 올 때까지 기다린다.
  await connection()
  if (!isDevDummyEnabled()) return createRealContext()
  const store = await cookies()
  const viewerKey = resolveViewerKey(store.get(DUMMY_COOKIE.VIEWER)?.value)
  if (viewerKey === DUMMY_VIEWER.REAL) return createRealContext()
  return createDummyContext(viewerKey, store.get(DUMMY_COOKIE.SCENARIO)?.value)
}

// 레이아웃과 본문이 각각 불러도 요청 안에서 세션을 한 번만 읽는다
export const getRequestContext = cache(createRequestContext)
