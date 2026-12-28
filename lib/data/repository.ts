// 화면이 쓰는 데이터 접근 인터페이스. Phase 3에서 Supabase 구현으로 바꿔도 화면 코드는 고치지 않는다.
// 모든 함수는 비동기이며, viewerId가 null이면 비로그인(미가입자)이다.
// 반환값은 보는 사람 기준으로 이미 걸러져 있어야 한다. 화면이 숨기는 방식에 기대지 않는다.

import type { UserRole } from '@/lib/constants/role'
import type { EventPhase } from '@/lib/constants/status'

import type {
  RemittanceStatus,
  ResponseStatus,
  UserStatus,
} from '@/lib/constants/status'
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
  imageUrl: string | null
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

// 모임 상세의 이벤트 목록에는 초대 코드를 싣지 않는다 (DB도 일반 조회에서 제외)
export type GroupEventItem = Pick<
  Event,
  'id' | 'title' | 'starts_at' | 'status'
>

export type GroupDetail = {
  // 초대 코드는 group이 아니라 inviteCode로만 전달한다
  group: Omit<Group, 'invite_code'>
  isOwner: boolean
  // 주최자에게만 값이 있고, 나머지는 null
  inviteCode: string | null
  members: GroupMemberView[]
  upcomingEvents: GroupEventItem[]
  pastEvents: GroupEventItem[]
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
// 초대 상세는 로그인 사용자에게만 채운다. 비로그인 응답에는 값 자체를 싣지 않는다.
export type InviteDetail = {
  description: string | null
  imageUrl: string | null
  participantCount: number
  hostName: string
  hostAvatarUrl: string | null
}

export type EventInviteDetail = InviteDetail & { location: string | null }

export type GroupInviteDetail = InviteDetail & { name: string }

export type InvitePreview =
  | {
      kind: 'event'
      eventId: string
      title: string
      startsAt: string
      detail: EventInviteDetail | null
    }
  | { kind: 'group'; detail: GroupInviteDetail | null }

// 관리자 화면 응답. 장소, 초대 코드, 계좌, 이메일 원문은 포함하지 않는다 (Task 004A·027A).
export type AdminCardValue = {
  value: number
  // 전월 대비 증감률(%). 전월 값이 0이면 null이고 화면은 '-'로 표시한다
  deltaPercent: number | null
}

export type AdminCards = {
  totalEvents: AdminCardValue
  totalUsers: AdminCardValue
  ongoingEvents: number
  newEventsThisMonth: AdminCardValue
}

export type AdminEventRow = {
  id: string
  title: string
  startsAt: string
  createdAt: string
  imageUrl: string | null
  phase: EventPhase
  hostName: string
  groupName: string | null
  attendingCount: number
  // 정원이 없으면 null
  capacity: number | null
  // 예정 이벤트만 취소할 수 있다
  canCancel: boolean
}

export type AdminUserRow = {
  id: string
  displayName: string
  maskedEmail: string
  avatarUrl: string | null
  status: UserStatus
  role: UserRole
  createdAt: string
  groupCount: number
  eventCount: number
  isSelf: boolean
  // 본인과 다른 관리자는 정지할 수 없다
  canSuspend: boolean
}

export type AdminDashboard = {
  cards: AdminCards
  recentEvents: AdminEventRow[]
  recentUsers: AdminUserRow[]
}

export type AdminMonthlyPoint = {
  label: string
  users: number
  events: number
}

export type AdminStats = {
  monthly: AdminMonthlyPoint[]
  phaseCounts: Record<EventPhase, number>
  groupCount: number
  unpaidCount: number
}

export type OwnSettings = {
  displayName: string
  email: string
  avatarUrl: string | null
  // 가입일 (ISO 문자열)
  joinedAt: string
}

export type DataRepository = {
  getHomeData(viewerId: string | null): Promise<HomeData | null>
  getGroupDetail(
    viewerId: string | null,
    groupId: string,
  ): Promise<GroupDetail | null>
  getInvitePreview(
    viewerId: string | null,
    inviteCode: string,
  ): Promise<InvitePreview | null>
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
  listAdminEvents(viewerId: string | null): Promise<AdminEventRow[] | null>
  listAdminUsers(viewerId: string | null): Promise<AdminUserRow[] | null>
  getAdminStats(viewerId: string | null): Promise<AdminStats | null>
  getOwnSettings(viewerId: string | null): Promise<OwnSettings | null>
  // 메뉴 표시용 역할. 관리자 화면 접근 자체는 getAdminDashboard의 검사가 막는다.
  getViewerRole(viewerId: string | null): Promise<UserRole | null>
}
