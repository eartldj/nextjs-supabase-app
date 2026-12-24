// 도메인 타입. 필드명은 PRD 데이터 모델과 DB 컬럼명을 따른다 (Task 012에서 생성 타입과 대조).
// 시각은 ISO 문자열, 금액은 원 단위 정수로 다룬다.

import type { UserRole } from '@/lib/constants/role'
import type {
  EventStatus,
  RemittanceStatus,
  SettlementType,
  StoredResponseStatus,
  UserStatus,
} from '@/lib/constants/status'

// 사용자 공개 정보. 이메일은 본인 설정 화면에서만 쓰므로 여기에 넣지 않는다.
export type Profile = {
  id: string
  display_name: string
  role: UserRole
  status: UserStatus
  avatar_url: string | null
  created_at: string
}

export type Group = {
  id: string
  owner_id: string
  name: string
  description: string | null
  invite_code: string
  // 모임 대표 이미지. 없으면 null이고 화면은 이름 첫 글자를 쓴다
  image_url: string | null
  created_at: string
}

export type GroupMember = {
  group_id: string
  user_id: string
  joined_at: string
}

export type Event = {
  id: string
  // 모임 이벤트면 모임 ID, 단독 이벤트면 null
  group_id: string | null
  host_id: string
  title: string
  starts_at: string
  location: string | null
  description: string | null
  // null이면 정원 제한 없음
  capacity: number | null
  status: EventStatus
  invite_code: string
  // 이벤트 썸네일. 없으면 null이고 화면은 대체 표시를 쓴다
  image_url: string | null
  created_at: string
}

export type EventResponse = {
  event_id: string
  user_id: string
  status: StoredResponseStatus
  responded_at: string
}

export type Notice = {
  id: string
  event_id: string
  author_id: string
  content: string
  created_at: string
}

export type Carpool = {
  id: string
  event_id: string
  driver_id: string
  seat_count: number
  departure_place: string
  departure_at: string
}

export type CarpoolRider = {
  event_id: string
  carpool_id: string
  user_id: string
}

export type Settlement = {
  id: string
  event_id: string
  // 카풀비 정산일 때만 차량 ID
  carpool_id: string | null
  type: SettlementType
  title: string
  total_amount: number
}

// 입금 계좌. 대상자와 주최자에게만 공개되므로 조회 권한을 따로 둔다 (Task 012)
export type SettlementAccount = {
  settlement_id: string
  bank_name: string
  account_number: string
  account_holder: string
}

// 정산 대상자별 금액과 송금 상태
export type SettlementItem = {
  settlement_id: string
  user_id: string
  amount: number
  status: RemittanceStatus
}
