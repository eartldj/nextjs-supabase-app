// 화면이 쓰는 데이터 진입점. 요청마다 역할과 시나리오를 정하고 저장소를 돌려준다.
import { cookies } from 'next/headers'
import {
  DUMMY_COOKIE,
  DUMMY_SCENARIO,
  DUMMY_VIEWER_ID,
  isDevDummyEnabled,
  resolveScenarioKey,
  resolveViewerKey,
} from './dummy/config'
import { createDummyRepository } from './dummy/repository'
import type { DataRepository } from './repository'

export type RequestContext = {
  viewerId: string | null
  repository: DataRepository
}

// 개발 환경에서만 더미 쿠키를 읽는다. 운영에서는 미가입자로 보고, 빈 더미 데이터만 쓴다
// (더미 초대 코드 같은 값이 운영에 노출되지 않도록). 실제 세션 연결은 Phase 3에서 이 함수를 바꾼다.
export async function getRequestContext(): Promise<RequestContext> {
  if (!isDevDummyEnabled()) {
    return {
      viewerId: null,
      repository: createDummyRepository(undefined, DUMMY_SCENARIO.EMPTY),
    }
  }
  const store = await cookies()
  const viewerKey = resolveViewerKey(store.get(DUMMY_COOKIE.VIEWER)?.value)
  const scenario = resolveScenarioKey(store.get(DUMMY_COOKIE.SCENARIO)?.value)
  return {
    viewerId: DUMMY_VIEWER_ID[viewerKey],
    repository: createDummyRepository(() => new Date(), scenario),
  }
}
