// 화면이 쓰는 데이터 접근 인터페이스. Phase 3에서 Supabase 구현으로 바꿔도 화면 코드는 고치지 않는다.
// 모든 함수는 비동기이며, viewerId가 null이면 비로그인(미가입자)이다.
// 반환값은 보는 사람 기준으로 이미 걸러져 있어야 한다. 화면이 숨기는 방식에 기대지 않는다.

import type { RemittanceStatus, ResponseStatus } from '@/lib/constants/status'
import type {
  Carpool,
  Event,
  Group,
  Notice,
  Settlement,
  SettlementAccount,
} from '@/lib/types/domain'

export type ResponseRow = {
  userId: string
  displayName: string
  status: ResponseStatus
}

export type HomeEventItem = {
  event: Event
  groupName: string | null
  myStatus: ResponseStatus
}

export type HomeTodo =
  | {
      kind: 'respond'
      eventId: string
      eventTitle: string
      startsAt: string
    }
  | {
      kind: 'remit'
      eventId: string
      settlementId: string
      settlementTitle: string
      amount: number
    }

export type GroupSummary = {
  id: string
  name: string
  memberCount: number
}

export type HomeData = {
  upcoming: HomeEventItem[]
  todos: HomeTodo[]
  groups: GroupSummary[]
}

export type GroupMemberView = {
  userId: string
  displayName: string
  isOwner: boolean
}

export type GroupDetail = {
  group: Group
  isOwner: boolean
  members: GroupMemberView[]
  upcomingEvents: Event[]
  pastEvents: Event[]
}

export type EventDetail = {
  event: Event
  groupName: string | null
  canManage: boolean
  myStatus: ResponseStatus
  attendingCount: number
  // 정원이 없으면 null
  remainingSeats: number | null
  isFull: boolean
}

export type Attendance = {
  rows: ResponseRow[]
  // 주최자이면서 모임 이벤트일 때만 값이 있고, 그 밖에는 null
  unanswered: ResponseRow[] | null
}

export type NoticeView = Notice & {
  authorName: string
}

export type CarpoolRiderView = {
  userId: string
  displayName: string
}

export type CarpoolView = {
  carpool: Carpool
  driverName: string
  riders: CarpoolRiderView[]
  remainingSeats: number
}

export type SettlementItemView = {
  userId: string
  displayName: string
  amount: number
  status: RemittanceStatus
}

export type SettlementView = {
  settlement: Settlement
  items: SettlementItemView[]
  // 주최자와 대상자에게만 값이 있다
  account: SettlementAccount | null
}

// 비로그인에게는 이벤트 제목과 일시만 보인다. eventId는 참여 후 이벤트 상세로 이동할 때 쓴다.
export type InvitePreview =
  | { kind: 'event'; eventId: string; title: string; startsAt: string }
  | { kind: 'group' }

export type AdminDashboard = {
  counts: {
    users: number
    groups: number
    scheduledEvents: number
    unpaidItems: number
  }
  recentEvents: Event[]
  users: { displayName: string; createdAt: string }[]
}

export type OwnSettings = {
  displayName: string
  email: string
}

export type DataRepository = {
  getHomeData(viewerId: string | null): Promise<HomeData | null>
  getGroupDetail(
    viewerId: string | null,
    groupId: string,
  ): Promise<GroupDetail | null>
  getInvitePreview(inviteCode: string): Promise<InvitePreview | null>
  getEventDetail(
    viewerId: string | null,
    eventId: string,
  ): Promise<EventDetail | null>
  getAttendance(
    viewerId: string | null,
    eventId: string,
  ): Promise<Attendance | null>
  listNotices(
    viewerId: string | null,
    eventId: string,
  ): Promise<NoticeView[] | null>
  listCarpools(
    viewerId: string | null,
    eventId: string,
  ): Promise<CarpoolView[] | null>
  listSettlements(
    viewerId: string | null,
    eventId: string,
  ): Promise<SettlementView[] | null>
  getAdminDashboard(viewerId: string | null): Promise<AdminDashboard | null>
  getOwnSettings(viewerId: string | null): Promise<OwnSettings | null>
}
