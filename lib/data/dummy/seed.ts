// 더미 시드 데이터. 모든 시각은 기준 시각(now)에서의 상대 오프셋으로 만들어 날짜가 지나도 시나리오가 유지되게 한다.
import { USER_ROLE } from '@/lib/constants/role'
import {
  EVENT_STATUS,
  REMITTANCE_STATUS,
  RESPONSE_STATUS,
  SETTLEMENT_TYPE,
  USER_STATUS,
} from '@/lib/constants/status'
import type {
  Carpool,
  CarpoolRider,
  Event,
  EventResponse,
  Group,
  GroupMember,
  Notice,
  Profile,
  Settlement,
  SettlementAccount,
  SettlementItem,
} from '@/lib/types/domain'

const HOURS_PER_DAY = 24
const MINUTES_PER_HOUR = 60
const SECONDS_PER_MINUTE = 60
const MS_PER_SECOND = 1000
const MS_PER_DAY =
  HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MS_PER_SECOND

// 기준 시각으로부터 며칠 떨어진 ISO 문자열을 돌려준다 (음수는 과거)
export type DayOffset = (days: number) => string

export type DummyAccount = Profile & { email: string }

export type DummySeed = {
  accounts: DummyAccount[]
  groups: Group[]
  groupMembers: GroupMember[]
  events: Event[]
  responses: EventResponse[]
  notices: Notice[]
  carpools: Carpool[]
  carpoolRiders: CarpoolRider[]
  settlements: Settlement[]
  settlementAccounts: SettlementAccount[]
  settlementItems: SettlementItem[]
}

// 고정 ID. 같은 대상을 여러 화면과 점검에서 쉽게 가리키도록 문자열로 둔다.
export const DUMMY_ID = {
  USER_HOST: 'dummy-user-host',
  USER_ATTENDEE: 'dummy-user-attendee',
  USER_MAYBE: 'dummy-user-maybe',
  USER_SILENT: 'dummy-user-silent',
  USER_ADMIN: 'dummy-user-admin',
  GROUP_RUNNING: 'dummy-group-running',
  EVENT_GROUP_UPCOMING: 'dummy-event-group-upcoming',
  EVENT_SOLO_UPCOMING: 'dummy-event-solo-upcoming',
  EVENT_GROUP_PAST: 'dummy-event-group-past',
  CARPOOL_GROUP_UPCOMING: 'dummy-carpool-group-upcoming',
  SETTLEMENT_GROUP_UPCOMING: 'dummy-settlement-group-upcoming',
} as const

// 시드에 쓰는 상대 날짜(일). 음수는 과거
const DAY_OFFSET = {
  ADMIN_JOINED: -120,
  HOST_JOINED: -90,
  ATTENDEE_JOINED: -80,
  MAYBE_JOINED: -70,
  SILENT_JOINED: -60,
  GROUP_CREATED: -60,
  MEMBER_JOINED: -50,
  UPCOMING_GROUP_EVENT: 3,
  UPCOMING_SOLO_EVENT: 10,
  PAST_GROUP_EVENT: -7,
  RECENT_RESPONSE: -1,
  EARLY_RESPONSE: -2,
  PAST_RESPONSE: -8,
  NOTICE_WRITTEN: -1,
  EVENT_1_CREATED: -12,
  EVENT_2_CREATED: -3,
  EVENT_3_CREATED: -20,
} as const

// 더미 이미지 경로. public/dummy/ 아래의 로컬 파일만 쓴다 (외부 주소 사용 안 함).
export const DUMMY_IMAGE = {
  AVATAR: {
    host: '/dummy/avatars/host.svg',
    attendee: '/dummy/avatars/attendee.svg',
    maybe: '/dummy/avatars/maybe.svg',
    silent: '/dummy/avatars/silent.svg',
    admin: '/dummy/avatars/admin.svg',
  } as Record<string, string>,
  GROUP: {
    '1': '/dummy/groups/1.svg',
  } as Record<string, string>,
  EVENT: {
    '1': '/dummy/events/1.svg',
    '2': '/dummy/events/2.svg',
    '3': '/dummy/events/3.svg',
  } as Record<string, string>,
} as const

function buildHostAndAttendeeAccounts(at: DayOffset): DummyAccount[] {
  return [
    {
      id: DUMMY_ID.USER_HOST,
      display_name: '김하늘',
      role: USER_ROLE.USER,
      created_at: at(DAY_OFFSET.HOST_JOINED),
      email: 'host@example.com',
      status: USER_STATUS.ACTIVE,
      avatar_url: DUMMY_IMAGE.AVATAR['host'],
    },
    {
      id: DUMMY_ID.USER_ATTENDEE,
      display_name: '이민준',
      role: USER_ROLE.USER,
      created_at: at(DAY_OFFSET.ATTENDEE_JOINED),
      email: 'attendee@example.com',
      status: USER_STATUS.ACTIVE,
      avatar_url: DUMMY_IMAGE.AVATAR['attendee'],
    },
  ]
}

function buildMaybeAndSilentAccounts(at: DayOffset): DummyAccount[] {
  return [
    {
      id: DUMMY_ID.USER_MAYBE,
      display_name: '박서연',
      role: USER_ROLE.USER,
      created_at: at(DAY_OFFSET.MAYBE_JOINED),
      email: 'maybe@example.com',
      status: USER_STATUS.ACTIVE,
      avatar_url: DUMMY_IMAGE.AVATAR['maybe'],
    },
    {
      id: DUMMY_ID.USER_SILENT,
      display_name: '최도윤',
      role: USER_ROLE.USER,
      created_at: at(DAY_OFFSET.SILENT_JOINED),
      email: 'silent@example.com',
      status: USER_STATUS.SUSPENDED,
      avatar_url: DUMMY_IMAGE.AVATAR['silent'],
    },
  ]
}

function buildAccounts(at: DayOffset): DummyAccount[] {
  return [
    ...buildHostAndAttendeeAccounts(at),
    ...buildMaybeAndSilentAccounts(at),
    {
      id: DUMMY_ID.USER_ADMIN,
      display_name: '관리자',
      role: USER_ROLE.ADMIN,
      created_at: at(DAY_OFFSET.ADMIN_JOINED),
      email: 'admin@example.com',
      status: USER_STATUS.ACTIVE,
      avatar_url: DUMMY_IMAGE.AVATAR['admin'],
    },
  ]
}

function buildGroups(at: DayOffset): Group[] {
  return [
    {
      id: DUMMY_ID.GROUP_RUNNING,
      owner_id: DUMMY_ID.USER_HOST,
      name: '주말 러닝 모임',
      description: '매주 토요일 아침 한강에서 가볍게 달려요',
      invite_code: 'DUMMYGRP1',
      image_url: DUMMY_IMAGE.GROUP['1'],
      created_at: at(DAY_OFFSET.GROUP_CREATED),
    },
  ]
}

function buildGroupMembers(at: DayOffset): GroupMember[] {
  return [
    DUMMY_ID.USER_HOST,
    DUMMY_ID.USER_ATTENDEE,
    DUMMY_ID.USER_MAYBE,
    DUMMY_ID.USER_SILENT,
  ].map((userId) => ({
    group_id: DUMMY_ID.GROUP_RUNNING,
    user_id: userId,
    joined_at: at(DAY_OFFSET.MEMBER_JOINED),
  }))
}

function buildGroupUpcomingEvent(at: DayOffset): Event {
  return {
    id: DUMMY_ID.EVENT_GROUP_UPCOMING,
    group_id: DUMMY_ID.GROUP_RUNNING,
    host_id: DUMMY_ID.USER_HOST,
    title: '토요일 아침 러닝',
    starts_at: at(DAY_OFFSET.UPCOMING_GROUP_EVENT),
    location: '한강공원 반포지구',
    description: '5km 가볍게 달린 뒤 간단히 식사해요',
    capacity: 5,
    status: EVENT_STATUS.SCHEDULED,
    invite_code: 'DUMMYEVT1',
    image_url: DUMMY_IMAGE.EVENT['1'],
    created_at: at(DAY_OFFSET.EVENT_1_CREATED),
  }
}

function buildSoloUpcomingEvent(at: DayOffset): Event {
  return {
    id: DUMMY_ID.EVENT_SOLO_UPCOMING,
    group_id: null,
    host_id: DUMMY_ID.USER_HOST,
    title: '친구 저녁 모임',
    starts_at: at(DAY_OFFSET.UPCOMING_SOLO_EVENT),
    location: '합정역 근처',
    description: null,
    capacity: null,
    status: EVENT_STATUS.SCHEDULED,
    invite_code: 'DUMMYEVT2',
    image_url: DUMMY_IMAGE.EVENT['2'],
    created_at: at(DAY_OFFSET.EVENT_2_CREATED),
  }
}

function buildUpcomingEvents(at: DayOffset): Event[] {
  return [buildGroupUpcomingEvent(at), buildSoloUpcomingEvent(at)]
}

function buildEvents(at: DayOffset): Event[] {
  return [
    ...buildUpcomingEvents(at),
    {
      id: DUMMY_ID.EVENT_GROUP_PAST,
      group_id: DUMMY_ID.GROUP_RUNNING,
      host_id: DUMMY_ID.USER_HOST,
      title: '지난주 러닝',
      starts_at: at(DAY_OFFSET.PAST_GROUP_EVENT),
      location: '한강공원 반포지구',
      description: null,
      capacity: null,
      status: EVENT_STATUS.SCHEDULED,
      invite_code: 'DUMMYEVT3',
      image_url: DUMMY_IMAGE.EVENT['3'],
      created_at: at(DAY_OFFSET.EVENT_3_CREATED),
    },
  ]
}

function buildUpcomingResponses(at: DayOffset): EventResponse[] {
  return [
    {
      event_id: DUMMY_ID.EVENT_GROUP_UPCOMING,
      user_id: DUMMY_ID.USER_HOST,
      status: RESPONSE_STATUS.ATTENDING,
      responded_at: at(DAY_OFFSET.EARLY_RESPONSE),
    },
    {
      event_id: DUMMY_ID.EVENT_GROUP_UPCOMING,
      user_id: DUMMY_ID.USER_ATTENDEE,
      status: RESPONSE_STATUS.ATTENDING,
      responded_at: at(DAY_OFFSET.RECENT_RESPONSE),
    },
    {
      event_id: DUMMY_ID.EVENT_GROUP_UPCOMING,
      user_id: DUMMY_ID.USER_MAYBE,
      status: RESPONSE_STATUS.MAYBE,
      responded_at: at(DAY_OFFSET.RECENT_RESPONSE),
    },
    {
      event_id: DUMMY_ID.EVENT_SOLO_UPCOMING,
      user_id: DUMMY_ID.USER_ATTENDEE,
      status: RESPONSE_STATUS.ATTENDING,
      responded_at: at(DAY_OFFSET.RECENT_RESPONSE),
    },
  ]
}

function buildResponses(at: DayOffset): EventResponse[] {
  return [
    ...buildUpcomingResponses(at),
    {
      event_id: DUMMY_ID.EVENT_GROUP_PAST,
      user_id: DUMMY_ID.USER_ATTENDEE,
      status: RESPONSE_STATUS.ATTENDING,
      responded_at: at(DAY_OFFSET.PAST_RESPONSE),
    },
  ]
}

function buildNoticesAndCarpools(at: DayOffset) {
  const notices: Notice[] = [
    {
      id: 'dummy-notice-1',
      event_id: DUMMY_ID.EVENT_GROUP_UPCOMING,
      author_id: DUMMY_ID.USER_HOST,
      content: '집합 시간은 7시 30분입니다. 늦으면 카톡 주세요.',
      created_at: at(DAY_OFFSET.NOTICE_WRITTEN),
    },
  ]
  const carpools: Carpool[] = [
    {
      id: DUMMY_ID.CARPOOL_GROUP_UPCOMING,
      event_id: DUMMY_ID.EVENT_GROUP_UPCOMING,
      driver_id: DUMMY_ID.USER_ATTENDEE,
      seat_count: 3,
      departure_place: '합정역 2번 출구',
      departure_at: at(DAY_OFFSET.UPCOMING_GROUP_EVENT),
    },
  ]
  const carpoolRiders: CarpoolRider[] = [
    {
      event_id: DUMMY_ID.EVENT_GROUP_UPCOMING,
      carpool_id: DUMMY_ID.CARPOOL_GROUP_UPCOMING,
      user_id: DUMMY_ID.USER_HOST,
    },
  ]
  return { notices, carpools, carpoolRiders }
}

function buildSettlementRecords() {
  const settlements: Settlement[] = [
    {
      id: DUMMY_ID.SETTLEMENT_GROUP_UPCOMING,
      event_id: DUMMY_ID.EVENT_GROUP_UPCOMING,
      carpool_id: null,
      type: SETTLEMENT_TYPE.GENERAL,
      title: '러닝 후 식사',
      total_amount: 30000,
    },
  ]
  const settlementAccounts: SettlementAccount[] = [
    {
      settlement_id: DUMMY_ID.SETTLEMENT_GROUP_UPCOMING,
      bank_name: '더미은행',
      account_number: '000-0000-0000-00',
      account_holder: '김하늘',
    },
  ]
  return { settlements, settlementAccounts }
}

function buildSettlementItems(): SettlementItem[] {
  return [
    {
      settlement_id: DUMMY_ID.SETTLEMENT_GROUP_UPCOMING,
      user_id: DUMMY_ID.USER_ATTENDEE,
      amount: 10000,
      status: REMITTANCE_STATUS.SENT,
    },
    {
      settlement_id: DUMMY_ID.SETTLEMENT_GROUP_UPCOMING,
      user_id: DUMMY_ID.USER_MAYBE,
      amount: 10000,
      status: REMITTANCE_STATUS.UNPAID,
    },
  ]
}

// 기준 시각을 한 번만 받아 모든 시드를 만든다. 같은 입력이면 같은 결과가 나온다.
export function createDummySeed(now: Date): DummySeed {
  const at: DayOffset = (days) =>
    new Date(now.getTime() + days * MS_PER_DAY).toISOString()
  const { notices, carpools, carpoolRiders } = buildNoticesAndCarpools(at)
  const { settlements, settlementAccounts } = buildSettlementRecords()
  return {
    accounts: buildAccounts(at),
    groups: buildGroups(at),
    groupMembers: buildGroupMembers(at),
    events: buildEvents(at),
    responses: buildResponses(at),
    notices,
    carpools,
    carpoolRiders,
    settlements,
    settlementAccounts,
    settlementItems: buildSettlementItems(),
  }
}
