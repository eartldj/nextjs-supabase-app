// 기본 시드에 상태 시나리오를 적용한다. 원본 시드는 바꾸지 않고 새 객체를 돌려준다.
import {
  REMITTANCE_STATUS,
  RESPONSE_STATUS,
  EVENT_STATUS,
} from '@/lib/constants/status'
import type { EventResponse } from '@/lib/types/domain'
import { DUMMY_SCENARIO, type DummyScenarioKey } from './config'
import { DUMMY_ID, type DummySeed } from './seed'
import { CARPOOL_SEAT_MIN } from '@/lib/constants/limits'

type Transform = (seed: DummySeed) => DummySeed

// 정원 마감: 3명 정원에 참석 3명 (주최자, 참여자, 미정이었던 멤버)
const FULL_CAPACITY = 3

function withResponses(
  seed: DummySeed,
  change: (responses: EventResponse[]) => EventResponse[],
): DummySeed {
  return { ...seed, responses: change(seed.responses) }
}

const applyFull: Transform = (seed) => {
  const withCapacity = {
    ...seed,
    events: seed.events.map((event) =>
      event.id === DUMMY_ID.EVENT_GROUP_UPCOMING
        ? { ...event, capacity: FULL_CAPACITY }
        : event,
    ),
  }
  return withResponses(withCapacity, (responses) =>
    responses.map((response) =>
      response.event_id === DUMMY_ID.EVENT_GROUP_UPCOMING &&
      response.user_id === DUMMY_ID.USER_MAYBE
        ? { ...response, status: RESPONSE_STATUS.ATTENDING }
        : response,
    ),
  )
}

// 카풀 만석: 좌석 1석에 탑승자 1명 (운전자 제외)
const applyCarpoolFull: Transform = (seed) => ({
  ...seed,
  carpools: seed.carpools.map((carpool) => ({
    ...carpool,
    seat_count: CARPOOL_SEAT_MIN,
  })),
})

// 미송금: 송금했어요 상태였던 참여자도 미송금으로 되돌린다
const applyUnpaid: Transform = (seed) => ({
  ...seed,
  settlementItems: seed.settlementItems.map((item) => ({
    ...item,
    status: REMITTANCE_STATUS.UNPAID,
  })),
})

// 미응답: 주최자 외에는 응답 기록을 지운다 (응답 기록이 없으면 미응답으로 파생됨)
const applyUnanswered: Transform = (seed) =>
  withResponses(seed, (responses) =>
    responses.filter(
      (response) =>
        response.event_id !== DUMMY_ID.EVENT_GROUP_UPCOMING ||
        response.user_id === DUMMY_ID.USER_HOST,
    ),
  )

// 취소된 이벤트: 상태만 바꾼다. 응답과 정산은 그대로 둔다 (PRD 가정 4)
const applyCancelled: Transform = (seed) => ({
  ...seed,
  events: seed.events.map((event) =>
    event.id === DUMMY_ID.EVENT_GROUP_UPCOMING
      ? { ...event, status: EVENT_STATUS.CANCELLED }
      : event,
  ),
})

// 빈 목록: 계정만 남기고 모임, 이벤트, 기록을 모두 없앤다
const applyEmpty: Transform = (seed) => ({
  ...seed,
  groups: [],
  groupMembers: [],
  events: [],
  responses: [],
  notices: [],
  carpools: [],
  carpoolRiders: [],
  settlements: [],
  settlementAccounts: [],
  settlementItems: [],
})

const TRANSFORMS: Record<DummyScenarioKey, Transform> = {
  [DUMMY_SCENARIO.DEFAULT]: (seed) => seed,
  [DUMMY_SCENARIO.FULL]: applyFull,
  [DUMMY_SCENARIO.CARPOOL_FULL]: applyCarpoolFull,
  [DUMMY_SCENARIO.UNPAID]: applyUnpaid,
  [DUMMY_SCENARIO.UNANSWERED]: applyUnanswered,
  [DUMMY_SCENARIO.CANCELLED]: applyCancelled,
  [DUMMY_SCENARIO.EMPTY]: applyEmpty,
}

export function applyScenario(
  seed: DummySeed,
  scenario: DummyScenarioKey,
): DummySeed {
  return TRANSFORMS[scenario](seed)
}
