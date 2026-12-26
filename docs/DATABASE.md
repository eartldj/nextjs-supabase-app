# 데이터베이스 스키마 설계 (Task 004)

> 상태: 사용자 검토 완료 (2026-12-26 결정 반영). 이 문서는 설계만 담으며 DB와 마이그레이션 파일은 변경하지 않는다.
> 구현은 Task 012가 이 문서를 그대로 옮겨 적용하고, 관리자 역할과 계정 상태는 Task 004A가 덧붙인다.

## 1. 개요

### 1.1 범위

- PRD 데이터 모델의 테이블 10개와 `profiles` 연계를 다룬다.
- 테이블 10개: `groups`, `group_members`, `events`, `event_responses`, `notices`, `carpools`, `carpool_riders`, `settlements`, `settlement_accounts`, `settlement_items`
- 현재 원격 DB에는 `public.profiles`만 있다. 나머지 10개는 이 문서의 설계 대상이다.

### 1.2 읽는 법

| 표기 | 의미 |
|------|------|
| (예약) | Task 004A·012A에서 추가될 항목. 이 문서에서는 자리만 표시 |
| (가정 N) | PRD·ROADMAP 가정 N번을 따른 항목 |
| (확정) | 사용자 검토를 마친 결정. 9절에 모음 |

### 1.3 설계 원칙

1. 모든 테이블에 RLS를 켜고 `revoke all` 후 필요한 컬럼만 `grant`한다. (기존 `profiles`와 같은 방식)
2. 멤버·참여자·주최자 판별은 외부에 노출되지 않는 스키마의 `security definer` 함수로 분리하고 `search_path`를 고정한다.
3. 정원·좌석처럼 동시성이 필요한 변경은 잠금을 거는 DB 함수로만 처리하고 클라이언트 직접 insert는 막는다.
4. 모임 이벤트의 미응답은 모임 멤버 중 응답 행이 없는 경우로 파생한다. 단독 이벤트에 링크로 참여한 사람은 `unanswered` 응답 행을 참여 기록으로 저장한다 (확정, 3.5절).
5. 초대 코드와 계좌는 일반 조회에서 제외하고 별도 경로로만 공개한다.

### 1.4 주의 사항 (004-1 대조 결과)

| # | 항목 | 내용 | 처리 |
|---|------|------|------|
| 1 | 표시 이름 | DB·PRD는 `full_name`, 도메인 타입은 `display_name` | DB는 `full_name` 유지, 조회 함수 반환 별칭을 `display_name`으로 통일 (확정) |
| 2 | `profiles.username` | 도메인 타입에 없음 | 유지 (확정) |
| 3 | `profiles.email` | 도메인 `Profile`에 없음 | 의도된 차이. 본인만 조회 |
| 4 | 예약 컬럼 | `role`, `status`, `image_url`(모임·이벤트) | 004A·012A에서 추가 (예약) |
| 5 | 시각 컬럼 | PRD 모델에 `created_at` 없음. 도메인에는 일부 테이블에만 있음 | `carpools`, `settlements`에만 추가 (확정) |
| 6 | 제한값 | 제목 50, 장소 100, 설명 500, 정산 항목 50, 정산 총액 1천만 원 상한이 코드에만 있음 | DB check에 같은 값 반영 |
| 7 | 초대 코드 | 도메인 타입에 평문으로 포함 | 일반 select에서 제외, 함수로만 반환 |
| 8 | 타인 조회 | `profiles`는 본인만 select | 표시 이름 반환 함수 필요 |
| 9 | 정산 상태 시각 | 송금·확인 시각 필드 없음 | 저장하지 않음 (확정) |

## 2. ERD

```mermaid
erDiagram
  profiles ||--o{ groups : "owner_id"
  profiles ||--o{ group_members : "user_id"
  groups ||--o{ group_members : "group_id"
  groups |o--o{ events : "group_id (null이면 단독)"
  profiles ||--o{ events : "host_id"
  events ||--o{ event_responses : "event_id"
  profiles ||--o{ event_responses : "user_id"
  events ||--o{ notices : "event_id"
  profiles ||--o{ notices : "author_id"
  events ||--o{ carpools : "event_id"
  profiles ||--o{ carpools : "driver_id"
  carpools ||--o{ carpool_riders : "carpool_id"
  events ||--o{ carpool_riders : "event_id"
  profiles ||--o{ carpool_riders : "user_id"
  events ||--o{ settlements : "event_id"
  carpools |o--o{ settlements : "carpool_id (카풀비만)"
  settlements ||--|| settlement_accounts : "settlement_id"
  settlements ||--o{ settlement_items : "settlement_id"
  profiles ||--o{ settlement_items : "user_id"

  profiles {
    uuid id PK
    text email
    text full_name
    text avatar_url
    text role "예약 (004A)"
    text status "예약 (004A)"
  }
  groups {
    uuid id PK
    uuid owner_id FK
    text name
    text description
    text invite_code
    text image_url "예약"
  }
  group_members {
    uuid group_id PK, FK
    uuid user_id PK, FK
    timestamptz joined_at
  }
  events {
    uuid id PK
    uuid group_id FK "nullable"
    uuid host_id FK
    text title
    timestamptz starts_at
    text location
    text description
    int capacity "nullable"
    text status
    text invite_code
    text image_url "예약"
  }
  event_responses {
    uuid event_id PK, FK
    uuid user_id PK, FK
    text status
    timestamptz responded_at
  }
  notices {
    uuid id PK
    uuid event_id FK
    uuid author_id FK
    text content
    timestamptz created_at
  }
  carpools {
    uuid id PK
    uuid event_id FK
    uuid driver_id FK
    int seat_count
    text departure_place
    timestamptz departure_at
  }
  carpool_riders {
    uuid event_id PK, FK
    uuid user_id PK, FK
    uuid carpool_id FK
  }
  settlements {
    uuid id PK
    uuid event_id FK
    uuid carpool_id FK "nullable"
    text type
    text title
    int total_amount
  }
  settlement_accounts {
    uuid settlement_id PK, FK
    text bank_name
    text account_number
    text account_holder
  }
  settlement_items {
    uuid settlement_id PK, FK
    uuid user_id PK, FK
    int amount
    text status
  }
```

ERD 해석

- `carpool_riders`는 `(event_id, user_id)`를 기본 키로 삼아 이벤트당 1인 1좌석을 보장하는 안이다. 확정은 3절에서 한다.
- `settlement_accounts`는 정산당 계좌 1건(1:1)으로 가정한다. PRD 필드가 `settlement_id`만 키로 제시하기 때문이다 (확정).
- `settlement_items`의 `(settlement_id, user_id)` 조합은 유일하다.
- 응답 `unanswered`는 `event_responses`에 저장하지 않는다.

## 3. 테이블 명세

공통 규칙

- 기본 키 `id`는 `uuid`, 기본값 `gen_random_uuid()`이다. 복합 기본 키 테이블은 별도 `id`를 두지 않는다.
- 시각은 `timestamptz`, 금액은 원 단위 `integer`이다.
- 글자 수 제한은 `char_length()`로 검사한다. 값은 앱의 입력 제한 상수와 같다.
- on delete: 사용자 계정 삭제는 MVP 범위 밖이므로, 사용자를 가리키는 `owner_id`, `host_id`, `driver_id`, `author_id`는 `restrict`로 둔다. 상위 행에 종속된 행은 `cascade`이다 (확정, 9절 5번).

### 3.1 profiles (기존, 참고)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| id | uuid | 아니오 | | PK, `auth.users.id` FK, on delete cascade |
| email | text | 아니오 | | 본인만 조회. 트리거로만 갱신 |
| username | text | 예 | | 현재 유지 (9절 2번) |
| full_name | text | 예 | | 표시 이름, 50자 이하 |
| avatar_url | text | 예 | | `https://`로 시작, 2048자 이하 |
| role | text | 아니오 | `user` | (예약, 004A) |
| status | text | 아니오 | `active` | (예약, 004A) |
| created_at, updated_at | timestamptz | 아니오 | `now()` | |

가입 트리거 변경 (Task 012): 현재 `handle_new_user`는 `id`와 `email`만 저장한다. 가입 폼에서 입력한 표시 이름(가입 메타데이터)을 `full_name`에 저장하도록 수정한다. 길이 50자 초과나 빈 값은 가입을 막지 않고 null로 저장하며, 설정 화면에서 입력하게 한다 (제안).

### 3.2 groups (모임)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| id | uuid | 아니오 | 자동 | PK |
| owner_id | uuid | 아니오 | | FK `profiles.id`, restrict. 모임 주최자 |
| name | text | 아니오 | | 1~50자 |
| description | text | 예 | | 500자 이하 |
| invite_code | text | 아니오 | 난수 | 유일. 일반 조회 제외 (6절) |
| image_url | text | 예 | | (예약) |
| created_at | timestamptz | 아니오 | `now()` | |

### 3.3 group_members (모임 명단)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| group_id | uuid | 아니오 | | PK 일부, FK `groups.id`, cascade |
| user_id | uuid | 아니오 | | PK 일부, FK `profiles.id`, cascade |
| joined_at | timestamptz | 아니오 | `now()` | |

모임을 만들면 주최자도 같은 함수 안에서 멤버로 등록한다. 멤버 목록과 미응답 계산이 한 기준으로 동작하기 위한 안이다 (확정).

### 3.4 events (이벤트)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| id | uuid | 아니오 | 자동 | PK |
| group_id | uuid | 예 | | FK `groups.id`, restrict. null이면 단독 이벤트 |
| host_id | uuid | 아니오 | | FK `profiles.id`, restrict. 모임 이벤트는 모임 주최자와 같아야 함 |
| title | text | 아니오 | | 1~50자 |
| starts_at | timestamptz | 아니오 | | |
| location | text | 예 | | 100자 이하 |
| description | text | 예 | | 500자 이하 |
| capacity | integer | 예 | | null이면 제한 없음. 1~20 |
| status | text | 아니오 | `scheduled` | `scheduled`, `cancelled` |
| invite_code | text | 아니오 | 난수 | 유일. 일반 조회 제외 (6절) |
| image_url | text | 예 | | (예약) |
| created_at | timestamptz | 아니오 | `now()` | |

### 3.5 event_responses (참석 응답)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| event_id | uuid | 아니오 | | PK 일부, FK `events.id`, cascade |
| user_id | uuid | 아니오 | | PK 일부, FK `profiles.id`, cascade |
| status | text | 아니오 | | `unanswered`, `attending`, `maybe`, `declined` (확정, 아래 설명) |
| responded_at | timestamptz | 아니오 | `now()` | |

`unanswered` 저장 여부 (확정)

- 문제: 단독 이벤트에는 멤버 명단이 없어서, 링크로 참여했지만 아직 응답하지 않은 사람을 기록할 곳이 없다. 이 사람이 이벤트를 열려면 참여 기록이 필요하다.
- 추천안: 참여 함수가 `unanswered` 행을 만든다. PRD 데이터 모델도 상태에 미응답을 포함한다. 모임 이벤트에서 응답 행이 없는 멤버는 계속 미응답으로 파생한다.
- 영향: 앱의 `StoredResponseStatus`(미응답 제외)를 Task 012에서 조정해야 한다. 정원은 `attending`만 센다.
- 대안: 참여 기록 전용 테이블을 추가한다. PRD의 테이블 10개 범위를 벗어나 비추천.

### 3.6 notices (공지)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| id | uuid | 아니오 | 자동 | PK |
| event_id | uuid | 아니오 | | FK `events.id`, cascade |
| author_id | uuid | 아니오 | | FK `profiles.id`, restrict. 이벤트 주최자 |
| content | text | 아니오 | | 1~2000자 |
| created_at | timestamptz | 아니오 | `now()` | 최신순 정렬 기준 |

### 3.7 carpools (등록 차량)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| id | uuid | 아니오 | 자동 | PK |
| event_id | uuid | 아니오 | | FK `events.id`, cascade |
| driver_id | uuid | 아니오 | | FK `profiles.id`, restrict. 참석 응답이 `attending`인 사용자 |
| seat_count | integer | 아니오 | | 운전자 제외. 1~8 |
| departure_place | text | 아니오 | | 1~100자 (제안: 장소 제한과 같게) |
| departure_at | timestamptz | 아니오 | | |
| created_at | timestamptz | 아니오 | `now()` | (제안) 정산과의 변경 시각 비교용 |

`(id, event_id)` 유일 제약을 함께 둔다. 탑승 행의 이벤트가 차량의 이벤트와 같음을 복합 FK로 보장하기 위함이다.

### 3.8 carpool_riders (탑승 좌석)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| event_id | uuid | 아니오 | | PK 일부 |
| user_id | uuid | 아니오 | | PK 일부, FK `profiles.id`, cascade |
| carpool_id | uuid | 아니오 | | 복합 FK `(carpool_id, event_id)` → `carpools(id, event_id)`, cascade |

`(event_id, user_id)`가 기본 키이므로 이벤트당 1인 1좌석이 보장된다.

### 3.9 settlements (정산)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| id | uuid | 아니오 | 자동 | PK |
| event_id | uuid | 아니오 | | FK `events.id`, cascade |
| carpool_id | uuid | 예 | | FK `carpools.id`, set null. 일반 정산은 항상 null (확정, 5.4절) |
| type | text | 아니오 | | `general`, `carpool` |
| title | text | 아니오 | | 1~50자 |
| total_amount | integer | 아니오 | | 0~10,000,000 (원) |
| created_at | timestamptz | 아니오 | `now()` | (제안) 참석·탑승 변경 안내 판단용 |

### 3.10 settlement_accounts (입금 계좌)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| settlement_id | uuid | 아니오 | | PK, FK `settlements.id`, cascade. 정산당 1건 (확정) |
| bank_name | text | 아니오 | | 1~30자 (제안) |
| account_number | text | 아니오 | | 숫자와 하이픈 5~30자 (제안) |
| account_holder | text | 아니오 | | 1~50자 (제안) |

대상자와 주최자에게만 공개한다 (6절). 이 문서의 예시는 더미 값(`000-000-000000`)만 쓴다.

### 3.11 settlement_items (정산 대상자)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| settlement_id | uuid | 아니오 | | PK 일부, FK `settlements.id`, cascade |
| user_id | uuid | 아니오 | | PK 일부, FK `profiles.id`, cascade |
| amount | integer | 아니오 | | 0 이상, 정산 총액 상한 이하 |
| status | text | 아니오 | `unpaid` | `unpaid`, `sent`, `confirmed` |

주최자 본인 몫은 행을 만들지 않는다 (송금 상태 없음).

## 4. 제약 조건

### 4.1 필수 제약 5종

| # | 제약 | 대상 | 구현 | 검증 위치 |
|---|------|------|------|-----------|
| 1 | 모임·사용자 조합은 하나 | `group_members` | PK `(group_id, user_id)` | DB 제약 |
| 2 | 이벤트·사용자 조합은 하나 | `event_responses` | PK `(event_id, user_id)` | DB 제약 |
| 3 | 이벤트당 1인 1좌석 | `carpool_riders` | PK `(event_id, user_id)` | DB 제약 |
| 4 | 좌석 범위 1~8, 정원 범위 1~20 또는 null | `carpools.seat_count`, `events.capacity` | check | DB 제약 |
| 5 | 금액 범위, 상태 값 제한 | `settlements`, `settlement_items`, `events`, `event_responses` | check | DB 제약 |

### 4.2 상태 값 check

| 컬럼 | 허용 값 |
|------|---------|
| `events.status` | `scheduled`, `cancelled` |
| `event_responses.status` | `unanswered`, `attending`, `maybe`, `declined` (`unanswered` 저장은 확정, 3.5절) |
| `settlements.type` | `general`, `carpool` |
| `settlement_items.status` | `unpaid`, `sent`, `confirmed` |
| `profiles.status` | `active`, `suspended` (예약, 004A) |

### 4.3 금액과 범위 check

| 컬럼 | 규칙 |
|------|------|
| `settlements.total_amount` | 0 이상 10,000,000 이하 정수 |
| `settlement_items.amount` | 0 이상 10,000,000 이하 정수 |
| `events.capacity` | null 또는 1~20 |
| `carpools.seat_count` | 1~8 |
| 글자 수 | 모임 이름 1~50, 소개 ≤500, 이벤트 제목 1~50, 장소 ≤100, 설명 ≤500, 공지 1~2000, 정산 항목 이름 1~50, 표시 이름 ≤50 |

### 4.4 관계·유일 제약

| 제약 | 구현 |
|------|------|
| 초대 코드 유일 | `groups.invite_code`, `events.invite_code` 각각 unique |
| 탑승 행의 이벤트가 차량의 이벤트와 일치 | `carpools (id, event_id)` unique + `carpool_riders` 복합 FK |
| 일반 정산은 차량을 갖지 않음 | check `type = 'carpool' or carpool_id is null`. 카풀비 정산은 차량이 해제되면 `carpool_id`가 null이 될 수 있음 |
| 운전자당 이벤트 1대 | unique `(event_id, driver_id)` (확정, 로드맵 제안) |

### 4.5 행 사이 규칙 (check로 불가, 함수 또는 트리거로 검증)

| 규칙 | 검증 방식 |
|------|-----------|
| 정원은 `attending` 수 이하이며 현재 참석 인원보다 줄일 수 없음 (가정 3) | 5절 RPC |
| 탑승 인원은 `seat_count` 이하 | 5절 RPC |
| 탑승자와 운전자는 `attending`이며, 운전자는 다른 차량에 탑승 불가 | 5절 RPC |
| 모임 이벤트의 `host_id`는 모임 `owner_id`와 같음 | 이벤트 생성 함수 |
| 정산 대상 금액 합계는 총액 이하 (가정 5) | 지연 검사 트리거 또는 저장 함수 |
| 카풀비 정산 대상은 해당 차량 탑승자 중 운전자 제외 | 정산 생성 함수 |
| 취소된 이벤트는 응답·카풀 변경 불가, 정산은 허용 (가정 4) | 5절 RPC와 정산 함수 |
| 정산 상태 전이: `unpaid`→`sent`(본인), `sent`→`confirmed`(주최자), 주최자는 `unpaid`로 되돌림 가능 (가정 6) | 정산 상태 변경 함수 |

### 4.6 인덱스 (제안)

| 대상 | 이유 |
|------|------|
| `group_members (user_id)` | 내 모임 조회 |
| `events (group_id, starts_at)` | 모임 상세의 예정·지난 이벤트 |
| `event_responses (event_id, status)` | 정원 집계와 명단 |
| `notices (event_id, created_at desc)` | 최신순 공지 |
| `carpools (event_id)`, `carpool_riders (carpool_id)` | 차량별 탑승자 |
| `settlements (event_id)`, `settlement_items (user_id)` | 정산 목록, 내 송금 할 일 |

## 5. 동시성 설계

### 5.1 방식

- 정원과 좌석을 바꾸는 쓰기는 모두 DB 함수(RPC)로만 처리한다. 클라이언트에는 해당 테이블의 insert·update·delete 권한을 주지 않는다 (`revoke`).
- 각 함수는 시작할 때 해당 이벤트 행을 `select ... for update`로 잠근다. 같은 이벤트의 정원·좌석 변경이 한 줄로 직렬화되므로 동시에 신청해도 초과하지 않는다.
- 잠금 순서는 항상 이벤트 행 하나뿐이다. 다른 행을 먼저 잠그지 않아 교착이 생기지 않는다.
- 정원 집계와 좌석 집계는 잠금을 잡은 뒤 같은 트랜잭션 안에서 센다. 클라이언트가 보낸 인원 수는 믿지 않는다.
- 호출자는 함수 안에서 `auth.uid()`로 확인하며, 인자로 사용자 ID를 받지 않는다.

### 5.2 RPC 목록

| 함수 | 하는 일 | 거부 조건 |
|------|---------|-----------|
| `set_event_response(event_id, status)` | 본인 응답 저장. `attending`이면 정원 확인 | 취소된 이벤트, 비참여자, 정원 가득(`attending`으로 바꿀 때) |
| `update_event(event_id, ...)` | 이벤트 수정. 정원 변경 포함 | 주최자 아님, 정원이 현재 `attending` 수보다 작음 (가정 3) |
| `cancel_event(event_id)` | `status`를 `cancelled`로 변경 | 주최자 아님 |
| `register_carpool(event_id, seat_count, place, at)` | 차량 등록 | 취소된 이벤트, `attending` 아님, 이미 탑승 중, 이미 차량 등록 (확정) |
| `cancel_carpool(carpool_id)` | 차량 등록 취소. 탑승자 전원 해제 | 운전자 아님, 취소된 이벤트 |
| `join_carpool(carpool_id)` | 탑승 신청(선착순) | 취소된 이벤트, `attending` 아님, 운전자, 이미 탑승 중, 좌석 가득 |
| `leave_carpool(event_id)` | 본인 탑승 취소 | 취소된 이벤트 |

### 5.3 참석 변경 시 자동 해제

`set_event_response`가 응답을 `attending`에서 `maybe` 또는 `declined`로 바꿀 때, 같은 트랜잭션에서 다음을 처리한다.

| 변경하는 사람의 상태 | 처리 |
|----------------------|------|
| 탑승자 | `carpool_riders`의 본인 행 삭제 (좌석 반환) |
| 운전자 | `carpools` 행 삭제. 탑승 행은 FK cascade로 함께 삭제 |

- 변경 전 확인 창은 화면이 맡는다. 함수는 확인된 요청을 처리하기만 한다.
- 정원 마감 상태에서도 `maybe`, `declined`로 바꾸는 것은 항상 허용한다.
- 정원이 찬 이벤트에서 참석 취소로 자리가 나면 다음 신청자가 `attending`을 얻는다. 대기자 자동 승격은 Task 033 범위이므로 여기서는 하지 않는다.

### 5.4 정산과의 관계

- 정산은 생성 후 참석·탑승이 바뀌어도 대상과 금액을 자동으로 바꾸지 않는다 (PRD). 주최자가 직접 수정한다.
- 화면에 변경 사실을 안내하려면 참석·탑승 변경 시각과 정산 생성 시각 비교가 필요하다. `settlements.created_at`과 `carpools.created_at`을 추가해 비교한다 (확정).
- 카풀비 정산이 있는 차량이 해제되면 `settlements.carpool_id`는 null이 된다. 대상과 금액은 유지되고 주최자가 정리한다 (확정).
- 취소된 이벤트도 정산 생성·상태 변경은 계속 허용한다 (가정 4).

### 5.5 정산 금액 합계

- 대상 금액 합계가 총액을 넘지 않는 규칙은 행 사이 규칙이라 check로 쓸 수 없다. 정산 저장 함수 한 곳에서 대상 목록과 금액을 함께 받아 검사한 뒤 저장한다.
- 같은 정산을 두 사람이 동시에 수정하는 경우는 주최자 한 명만 수정하므로 정산 행 잠금으로 충분하다.

## 6. 권한 매트릭스

> Task 004A가 관리자 역할 열과 관리자 쓰기 함수를 이 절에 덧붙인다.

### 6.1 역할 정의

| 역할 | 정의 |
|------|------|
| 비로그인 | `anon`. 어떤 테이블도 직접 조회할 수 없고, 초대 미리보기 함수만 호출 가능 |
| 무관 로그인 | 로그인했지만 해당 모임·이벤트와 관계없는 사용자 |
| 모임 멤버 | `group_members`에 행이 있는 사용자 |
| 이벤트 참여자 | `event_responses`에 행이 있거나, 모임 이벤트의 모임 멤버인 사용자 |
| 주최자 | 모임은 `owner_id`, 이벤트는 `host_id`인 사용자 (모임 이벤트의 주최자는 모임 주최자) |
| 정산 대상자 | 해당 정산의 `settlement_items`에 행이 있는 사용자 |

### 6.2 테이블 × 역할 매트릭스

표기: S 조회, I 추가, U 수정, D 삭제. `*`는 RPC로만 가능(직접 쓰기 권한 없음). 빈 칸(—)은 불가.
모든 쓰기는 취소된 이벤트에서 응답·카풀이 막히고 정산은 허용된다 (가정 4).

| 테이블 | 비로그인 | 무관 로그인 | 모임 멤버 | 이벤트 참여자 | 주최자 | 정산 대상자 |
|--------|----------|-------------|-----------|---------------|--------|-------------|
| profiles | — | 본인 행 S, U(표시 이름·아바타) | 같음 | 같음 | 같음 | 같음 |
| groups | — | I* (모임 만들기) | S (초대 코드 제외) | — | S, U(이름·소개), 초대 코드 재발급* | — |
| group_members | — | I* (초대 코드로 가입) | S (같은 모임, 표시 이름은 함수) | — | S | — |
| events | — | I* (이벤트 만들기, 초대 코드로 참여) | S (모임 이벤트, 초대 코드 제외) | S (초대 코드 제외) | S, U(제목·일시·장소·설명·정원*), 취소*, 초대 코드 재발급* | — |
| event_responses | — | — | — | S (같은 이벤트 전체), 본인 행 I*·U* | S | — |
| notices | — | — | S (모임 이벤트) | S | S, I (작성) | — |
| carpools | — | — | S (모임 이벤트) | S, 운전자 본인 I*·D* | S | — |
| carpool_riders | — | — | S (모임 이벤트) | S, 본인 I*·D* | S | — |
| settlements | — | — | — | — | S, I*, U* | S (본인 대상 정산만) |
| settlement_accounts | — | — | — | — | S, I*, U* | S (본인 대상 정산만) |
| settlement_items | — | — | — | — | S (전원), I*·U*(대상·금액·확인·되돌림) | S (본인 행만), U*(`sent`로 표시) |

매트릭스 설명

- 대상이 아닌 참여자에게는 정산 항목 자체를 보이지 않는다 (로드맵 제안, 확정).
- 공지는 주최자만 작성한다. 수정·삭제는 PRD에 없으므로 허용하지 않는다.
- 모임 이벤트의 모임 멤버는 응답 행이 없어도 이벤트와 공지·카풀 조회가 가능하다.
- 이벤트 링크로 참여해도 모임에는 자동 가입되지 않는다 (가정 2). 따라서 모임 멤버가 아닌 참여자는 `groups`를 조회할 수 없다.
- 이벤트 참여자는 타인의 응답 상태와 표시 이름만 본다. 이메일은 어떤 경로로도 볼 수 없다.

### 6.3 컬럼 단위 grant 요약

| 테이블 | select 허용 컬럼 | 직접 수정 허용 컬럼 |
|--------|------------------|---------------------|
| profiles | 본인 행 전체 | `username`, `full_name`, `avatar_url` (기존). `role`, `status`는 제외 (예약) |
| groups | `invite_code` 제외 전체 | `name`, `description`, `image_url`(예약) |
| group_members | 전체 | 없음 |
| events | `invite_code` 제외 전체 | `title`, `starts_at`, `location`, `description`, `image_url`(예약). `capacity`, `status`는 RPC |
| event_responses | 전체 | 없음 |
| notices | 전체 | 추가만: `event_id`, `content` (`author_id`는 `auth.uid()` 고정) |
| carpools, carpool_riders | 전체 | 없음 |
| settlements | 전체 | 없음 |
| settlement_accounts | 전체 | 없음 |
| settlement_items | 전체 | 없음 |

### 6.4 초대 코드와 계좌 공개 범위

| 정보 | 볼 수 있는 사람 | 경로 |
|------|-----------------|------|
| 모임 초대 코드 | 모임 주최자 | `get_group_invite_code(group_id)` |
| 이벤트 초대 코드 | 이벤트 주최자 | `get_event_invite_code(event_id)` |
| 초대 미리보기(이벤트) | 코드를 가진 누구나, 비로그인 포함 | `get_invite_preview(code)`: 제목과 일시만 반환 |
| 초대 미리보기(모임) | 코드를 가진 누구나 | 유효 여부만 반환. 모임 정보 없음 (가정 1) |
| 재발급 | 해당 주최자 | `regenerate_group_invite_code`, `regenerate_event_invite_code`. 이전 코드는 즉시 무효, 기존 멤버·참여자는 유지 |
| 계좌 | 해당 정산의 대상자와 주최자 | `settlement_accounts` select 정책 |

- 코드는 추측할 수 없는 난수(UUID v4 기반 약 122비트)로 만든다. 미리보기 함수는 일치하지 않는 코드에 "사용할 수 없는 링크"만 알려 준다 (존재 여부 구분 없음).
- 일반 select grant에서 `invite_code` 컬럼을 제외했으므로, 직접 조회로는 어떤 역할도 코드를 읽을 수 없다. 관리자도 마찬가지다 (가정 8).
- 계좌번호는 미송금 안내 문구에 넣지 않는다 (PRD). 앱 로그에도 남기지 않는다.

### 6.5 판별·조회 함수

판별 함수는 정책이 재귀로 같은 테이블을 읽는 문제를 피하려고 만든다.

| 구분 | 함수 | 위치 |
|------|------|------|
| 판별 | `is_group_member(group_id)`, `is_group_owner(group_id)`, `is_event_host(event_id)`, `is_event_participant(event_id)`, `is_settlement_target(settlement_id)` | 외부에 노출되지 않는 스키마 (이름은 Task 012에서 확정) |
| 이름 조회 | `list_group_members(group_id)`, `list_event_roster(event_id)` | 노출 스키마. 표시 이름과 상태만 반환, 이메일 없음 |
| 초대 | `get_invite_preview`, `get_group_invite_code`, `get_event_invite_code`, `regenerate_*`, `join_group_by_code`, `join_event_by_code` | 노출 스키마 |
| 동시성 | 5.2절 RPC | 노출 스키마 |
| 생성 | `create_group`(주최자를 멤버로 등록), `create_event`(모임 이벤트는 모임 주최자만, 응답 행 생성 없음) | 노출 스키마 |
| 정산 | `save_settlement`(정산·계좌·대상·금액을 한 번에 저장, 합계 검사), `set_remittance_status`(대상자는 `sent`, 주최자는 `confirmed`·`unpaid`) | 노출 스키마 |

공통 규칙

- 모든 함수는 `security definer`와 `set search_path = ''`를 함께 쓴다. 객체는 스키마를 붙여 부른다.
- `revoke execute ... from public, anon, authenticated` 후 필요한 역할에만 `grant execute`한다. `get_invite_preview`만 `anon`에 허용한다.
- 판별 함수가 있는 스키마는 API에 노출하지 않는다. 정책이 실행되도록 `authenticated`에는 해당 스키마 `usage`와 함수 `execute`만 준다.
- 반환 컬럼을 함수 안에서 고정해, 호출자가 다른 컬럼을 요청할 수 없게 한다.
- 호출자의 계정 상태가 정지(`suspended`)이면 쓰기 함수는 거부한다 (예약, 004A).

## 7. DDL 초안

Task 012가 `supabase/migrations/`에 새 파일로 옮겨 쓰는 초안이다. 이 문서에서는 파일을 만들거나 적용하지 않는다.

읽기 전 알아둘 점

- 9절의 추천안을 전제로 쓴 초안이다. 결정이 바뀌면 해당 줄을 함께 고친다.
- `role`, `status` 컬럼과 관리자 함수는 Task 012A 범위라 넣지 않았다. `image_url`은 로드맵대로 이 단계에 포함했다.
- 컬럼 단위 `select` 권한을 쓰므로 클라이언트는 `select('*')`를 쓸 수 없다. `invite_code` 권한이 없어 오류가 난다. 조회 코드는 컬럼을 직접 적는다.
- 오류 코드 문자열(`event_full` 등)은 Task 012에서 앱 상수와 맞춘다.

### 7.1 테이블과 제약

```sql
-- 모임
create table public.groups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete restrict,
  name text not null check (char_length(name) between 1 and 50),
  description text check (description is null or char_length(description) <= 500),
  invite_code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  image_url text check (
    image_url is null or (image_url ~ '^https://' and char_length(image_url) <= 2048)
  ),
  created_at timestamptz not null default now()
);

-- 모임 명단
create table public.group_members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index group_members_user_id_idx on public.group_members (user_id);

-- 이벤트 (group_id가 null이면 단독 이벤트)
create table public.events (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references public.groups (id) on delete restrict,
  host_id uuid not null references public.profiles (id) on delete restrict,
  title text not null check (char_length(title) between 1 and 50),
  starts_at timestamptz not null,
  location text check (location is null or char_length(location) <= 100),
  description text check (description is null or char_length(description) <= 500),
  capacity integer check (capacity is null or capacity between 1 and 20),
  status text not null default 'scheduled' check (status in ('scheduled', 'cancelled')),
  invite_code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  image_url text check (
    image_url is null or (image_url ~ '^https://' and char_length(image_url) <= 2048)
  ),
  created_at timestamptz not null default now()
);
create index events_group_starts_idx on public.events (group_id, starts_at);

-- 참석 응답 (unanswered 저장은 확정, 9절 12번)
create table public.event_responses (
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null check (status in ('unanswered', 'attending', 'maybe', 'declined')),
  responded_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
create index event_responses_event_status_idx on public.event_responses (event_id, status);
create index event_responses_user_idx on public.event_responses (user_id);

-- 공지
create table public.notices (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete restrict,
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index notices_event_created_idx on public.notices (event_id, created_at desc);

-- 등록 차량 (이벤트당 운전자 1대는 확정, 9절 7번)
create table public.carpools (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  driver_id uuid not null references public.profiles (id) on delete restrict,
  seat_count integer not null check (seat_count between 1 and 8),
  departure_place text not null check (char_length(departure_place) between 1 and 100),
  departure_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (id, event_id),
  unique (event_id, driver_id)
);

-- 탑승 좌석 (이벤트당 1인 1좌석: 기본 키)
create table public.carpool_riders (
  event_id uuid not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  carpool_id uuid not null,
  primary key (event_id, user_id),
  foreign key (carpool_id, event_id)
    references public.carpools (id, event_id) on delete cascade
);
create index carpool_riders_carpool_idx on public.carpool_riders (carpool_id);

-- 정산
create table public.settlements (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  carpool_id uuid references public.carpools (id) on delete set null,
  type text not null check (type in ('general', 'carpool')),
  title text not null check (char_length(title) between 1 and 50),
  total_amount integer not null check (total_amount between 0 and 10000000),
  created_at timestamptz not null default now(),
  check (type = 'carpool' or carpool_id is null)
);
create index settlements_event_idx on public.settlements (event_id);

-- 입금 계좌 (길이 제한은 제안값)
create table public.settlement_accounts (
  settlement_id uuid primary key references public.settlements (id) on delete cascade,
  bank_name text not null check (char_length(bank_name) between 1 and 30),
  account_number text not null check (account_number ~ '^[0-9-]{5,30}$'),
  account_holder text not null check (char_length(account_holder) between 1 and 50)
);

-- 정산 대상자 (주최자 본인 몫은 행을 만들지 않음)
create table public.settlement_items (
  settlement_id uuid not null references public.settlements (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount integer not null check (amount between 0 and 10000000),
  status text not null default 'unpaid' check (status in ('unpaid', 'sent', 'confirmed')),
  primary key (settlement_id, user_id)
);
create index settlement_items_user_idx on public.settlement_items (user_id);
```

### 7.2 판별 함수 (외부 비노출 스키마)

```sql
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create function private.is_group_member(p_group_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.group_members gm
    where gm.group_id = p_group_id and gm.user_id = (select auth.uid())
  )
$$;

create function private.is_group_owner(p_group_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.groups g
    where g.id = p_group_id and g.owner_id = (select auth.uid())
  )
$$;

create function private.is_event_host(p_event_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.events e
    where e.id = p_event_id and e.host_id = (select auth.uid())
  )
$$;

-- 주최자, 응답 기록이 있는 사용자, 모임 이벤트의 모임 멤버
create function private.is_event_participant(p_event_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.events e
    where e.id = p_event_id
      and (
        e.host_id = (select auth.uid())
        or exists (
          select 1 from public.event_responses r
          where r.event_id = e.id and r.user_id = (select auth.uid())
        )
        or (e.group_id is not null and private.is_group_member(e.group_id))
      )
  )
$$;

create function private.is_settlement_host(p_settlement_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.settlements s
    where s.id = p_settlement_id and private.is_event_host(s.event_id)
  )
$$;

create function private.is_settlement_target(p_settlement_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.settlement_items si
    where si.settlement_id = p_settlement_id and si.user_id = (select auth.uid())
  )
$$;

-- 함수마다 execute를 회수하고 정책 평가에 필요한 authenticated에만 부여
revoke execute on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;
```

### 7.3 RLS와 컬럼 단위 grant

```sql
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.events enable row level security;
alter table public.event_responses enable row level security;
alter table public.notices enable row level security;
alter table public.carpools enable row level security;
alter table public.carpool_riders enable row level security;
alter table public.settlements enable row level security;
alter table public.settlement_accounts enable row level security;
alter table public.settlement_items enable row level security;

revoke all on public.groups, public.group_members, public.events,
  public.event_responses, public.notices, public.carpools, public.carpool_riders,
  public.settlements, public.settlement_accounts, public.settlement_items
  from anon, authenticated;

-- select: 초대 코드 컬럼은 제외
grant select (id, owner_id, name, description, image_url, created_at)
  on public.groups to authenticated;
grant select on public.group_members to authenticated;
grant select (id, group_id, host_id, title, starts_at, location, description,
  capacity, status, image_url, created_at)
  on public.events to authenticated;
grant select on public.event_responses, public.notices, public.carpools,
  public.carpool_riders, public.settlements, public.settlement_accounts,
  public.settlement_items to authenticated;

-- 직접 쓰기: 허용 컬럼만 명시. 나머지는 RPC가 담당
grant update (name, description, image_url) on public.groups to authenticated;
grant update (title, starts_at, location, description, image_url)
  on public.events to authenticated;
grant insert (event_id, author_id, content) on public.notices to authenticated;

grant all on public.groups, public.group_members, public.events,
  public.event_responses, public.notices, public.carpools, public.carpool_riders,
  public.settlements, public.settlement_accounts, public.settlement_items
  to service_role;

-- 정책
create policy groups_select on public.groups
  for select to authenticated using (private.is_group_member(id));
create policy groups_update on public.groups
  for update to authenticated
  using (private.is_group_owner(id)) with check (private.is_group_owner(id));

create policy group_members_select on public.group_members
  for select to authenticated using (private.is_group_member(group_id));

create policy events_select on public.events
  for select to authenticated using (private.is_event_participant(id));
create policy events_update on public.events
  for update to authenticated
  using (private.is_event_host(id)) with check (private.is_event_host(id));

create policy event_responses_select on public.event_responses
  for select to authenticated using (private.is_event_participant(event_id));

create policy notices_select on public.notices
  for select to authenticated using (private.is_event_participant(event_id));
create policy notices_insert on public.notices
  for insert to authenticated
  with check (private.is_event_host(event_id) and author_id = (select auth.uid()));

create policy carpools_select on public.carpools
  for select to authenticated using (private.is_event_participant(event_id));
create policy carpool_riders_select on public.carpool_riders
  for select to authenticated using (private.is_event_participant(event_id));

create policy settlements_select on public.settlements
  for select to authenticated
  using (private.is_settlement_host(id) or private.is_settlement_target(id));
create policy settlement_accounts_select on public.settlement_accounts
  for select to authenticated
  using (private.is_settlement_host(settlement_id) or private.is_settlement_target(settlement_id));
create policy settlement_items_select on public.settlement_items
  for select to authenticated
  using (private.is_settlement_host(settlement_id) or user_id = (select auth.uid()));
```

### 7.4 RPC 골격

아래 두 함수만 골격을 둔다. 나머지 5.2절 함수는 같은 형식으로 Task 012에서 작성한다.

```sql
-- 응답 저장: 이벤트 행을 잠가 정원 초과를 막고, 참석 취소 시 좌석과 차량을 해제
create function public.set_event_response(p_event_id uuid, p_status text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_event public.events%rowtype;
  v_attending integer;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;
  if p_status not in ('attending', 'maybe', 'declined') then
    raise exception 'invalid_status';
  end if;

  select * into v_event from public.events where id = p_event_id for update;
  if not found or not private.is_event_participant(p_event_id) then
    raise exception 'event_not_found';
  end if;
  if v_event.status = 'cancelled' then
    raise exception 'event_cancelled';
  end if;

  if p_status = 'attending' and v_event.capacity is not null then
    select count(*) into v_attending from public.event_responses
    where event_id = p_event_id and status = 'attending' and user_id <> v_uid;
    if v_attending >= v_event.capacity then
      raise exception 'event_full';
    end if;
  end if;

  insert into public.event_responses (event_id, user_id, status)
  values (p_event_id, v_uid, p_status)
  on conflict (event_id, user_id)
  do update set status = excluded.status, responded_at = now();

  if p_status <> 'attending' then
    delete from public.carpools where event_id = p_event_id and driver_id = v_uid;
    delete from public.carpool_riders where event_id = p_event_id and user_id = v_uid;
  end if;
end;
$$;

revoke execute on function public.set_event_response(uuid, text) from public, anon;
grant execute on function public.set_event_response(uuid, text) to authenticated;

-- 초대 미리보기: 비로그인 허용. 이벤트는 제목·일시만, 모임은 유효 여부만
create function public.get_invite_preview(p_code text)
returns table (kind text, title text, starts_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select 'event'::text, e.title, e.starts_at
  from public.events e where e.invite_code = p_code
  union all
  select 'group'::text, null::text, null::timestamptz
  from public.groups g where g.invite_code = p_code
$$;

revoke execute on function public.get_invite_preview(text) from public;
grant execute on function public.get_invite_preview(text) to anon, authenticated;
```

### 7.5 작성 때 확인할 점

- 위 SQL은 이 문서에서 실행하지 않았다. Task 012에서 적용 전 문법과 정책을 확인하고, 적용은 사용자 승인 후에 한다.
- 적용 뒤 `get_advisors`로 보안 권고를 확인하고, `database.types.ts`를 도구로 다시 생성한다.
- 미리보기 함수는 `anon`에 열리므로 대량 대입 시도를 막는 방법(호출 제한)을 Task 017 전에 정한다.

## 8. PRD 가정 대응

| 번호 | 가정 | DB에서 반영하는 방법 | 관련 Task |
|------|------|----------------------|-----------|
| 1 | 비로그인 모임 초대는 초대 안내만 표시 | `get_invite_preview`가 모임은 유효 여부만 반환 | 007, 017 |
| 2 | 이벤트 링크 참여는 모임에 자동 가입하지 않음 | `join_event_by_code`가 `group_members`를 건드리지 않음. 모임 비멤버는 `groups` 조회 불가 | 017 |
| 3 | 정원은 현재 참석 인원보다 줄일 수 없음 | `update_event`가 이벤트 행을 잠근 뒤 `attending` 수와 비교 | 016, 018 |
| 4 | 취소된 이벤트는 응답·카풀 불가, 정산은 허용 | 응답·카풀 RPC가 `cancelled`에서 거부. 정산 함수는 상태를 검사하지 않음 | 018, 020, 023, 025 |
| 5 | 균등 분할 내림, 합계는 총액 이하 | 분할 계산은 앱이 하고, DB는 `amount` 범위와 정산 저장 함수의 합계 검사만 담당 | 022, 024 |
| 6 | 주최자는 미송금으로 되돌릴 수 있음 | 정산 상태 변경 함수가 주최자의 `unpaid` 복귀를 허용 | 023 |
| 7 | 이벤트 생성 후 가입한 멤버도 명단에 포함 | 명단을 현재 `group_members`와 `event_responses`로 조회 시점에 계산 (저장하지 않음) | 025, 027 |
| 8 | 관리자는 집계·표시 이름·마스킹 이메일·가입일만 봄 | 이 문서의 모든 grant에서 관리자 전용 권한을 주지 않음. 관리자 함수는 004A·012A | 004A, 012A, 027A |

## 9. 결정 항목

2026-12-26 사용자 검토에서 아래 추천안을 모두 확정했다. 대안을 택하려면 해당 항목과 초안 SQL을 함께 고친다.

| # | 항목 | 결정 | 대안 | 관련 Task |
|---|------|--------|------|-----------|
| 1 | 표시 이름 명칭 | DB 컬럼은 `full_name` 유지, 조회 함수 반환 별칭을 `display_name`으로 통일 | 컬럼 이름을 `display_name`으로 변경(기존 마이그레이션 영향) | Task 012 전 |
| 2 | `profiles.username` | 이번에는 유지, 쓰지 않으면 별도 마이그레이션으로 제거 | 지금 제거 | Task 012 전 |
| 3 | `created_at` 범위 | `carpools`, `settlements`에 추가(초안 반영). `settlement_items`는 제외 | 전 테이블에 추가 | Task 012 전 |
| 4 | 송금·확인 시각 | 이번에는 저장하지 않음 | `sent_at`, `confirmed_at` 추가 | Task 023 전 |
| 5 | 사용자 삭제 시 동작 | 사용자를 가리키는 주최·작성·운전 컬럼은 `restrict`, 종속 행은 `cascade` | 전부 `cascade` | Task 012 전 |
| 6 | 모임 생성 시 주최자의 멤버 등록 | 같은 함수에서 `group_members`에 등록 | 주최자는 멤버 행 없이 `owner_id`로만 판별 | Task 012 전 |
| 7 | 운전자당 등록 차량 수 | 이벤트당 1대 (유일 제약 반영) | 여러 대 허용 | Task 020 전 |
| 8 | 정산당 계좌 수 | 1건 (`settlement_id`가 기본 키) | 여러 계좌 허용 | Task 022 전 |
| 9 | 계좌·출발지 길이 | 은행 30, 번호 숫자·하이픈 5~30, 예금주 50, 출발지 100 | 다른 값 | Task 022 전 |
| 10 | 대상이 아닌 참여자의 정산 표시 | 항목 자체를 보이지 않음 | 항목 이름과 총액은 표시 | Task 022 전 |
| 11 | 취소된 이벤트의 초대 링크 | 링크 유지, 참여 후 이벤트 상세에서 취소 표시 | 링크를 사용할 수 없게 함 | Task 017 전 |
| 12 | `unanswered` 응답 행 저장 | 참여 기록으로 저장(3.5절) | 참여 기록 전용 테이블 추가 | Task 012 전 |
| 13 | 차량 해제 시 카풀비 정산 | `carpool_id`를 null로 두고 정산 유지(5.4절) | 정산이 있는 차량은 취소 거부 | Task 020 전 |
| 14 | 공지 수정·삭제 | 허용하지 않음(PRD에 없음) | 주최자 수정·삭제 허용 | Task 019 전 |
| 15 | 정산 삭제 | 허용하지 않음(PRD에 없음). 잘못 만든 정산은 수정으로 처리 | 주최자 삭제 허용 | Task 022 전 |
