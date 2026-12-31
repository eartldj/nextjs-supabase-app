# 데이터베이스 스키마 설계 (Task 004)

> 상태: 사용자 검토 완료 (2026-12-26 결정 반영). 이 문서는 설계만 담으며 DB와 마이그레이션 파일은 변경하지 않는다.
> 구현은 Task 012가 이 문서를 그대로 옮겨 적용한다. 관리자 설계는 10절(Task 004A)이며 1~9절의 해당 부분에도 반영되어 있다.

## 1. 개요

### 1.1 범위

- PRD 데이터 모델의 테이블 10개와 `profiles` 연계를 다룬다.
- 테이블 10개: `groups`, `group_members`, `events`, `event_responses`, `notices`, `carpools`, `carpool_riders`, `settlements`, `settlement_accounts`, `settlement_items`
- 관리자 목록 테이블 `admins`가 11번째로 추가된다 (사용자 선택, 10절).
- 현재 원격 DB에는 `public.profiles`만 있다. 나머지 11개는 이 문서의 설계 대상이다.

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
| 4 | 추가 컬럼·테이블 | 도메인의 `role`, `status`, `image_url` | `role`은 `admins` 행 유무로 파생(컬럼 없음), `status`·`suspended_at`·`admins`는 10절, `image_url`은 7.1절에 반영 (확정) |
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
  profiles ||--o| admins : "user_id"

  profiles {
    uuid id PK
    text email
    text full_name
    text avatar_url
    text status "active 또는 suspended"
    timestamptz suspended_at "nullable"
  }
  admins {
    uuid user_id PK, FK
    timestamptz granted_at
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
| status | text | 아니오 | `active` | `active`, `suspended`. 관리자만 변경 (10.2절) |
| suspended_at | timestamptz | 예 | | 정지 시각. 정지일 때만 값이 있음 (10.2절) |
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

### 3.12 admins (관리자 목록, Task 004A)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| user_id | uuid | 아니오 | | PK, FK `profiles.id`, cascade |
| granted_at | timestamptz | 아니오 | `now()` | 지정 시각 |

클라이언트 권한은 모두 회수한다. 행의 추가·삭제는 운영자의 DB 작업만 가능하다 (10.3, 10.8절).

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
| `profiles.status` | `active`, `suspended` (`(status = 'suspended') = (suspended_at is not null)` 함께 검사) |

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

> 관리자 열과 관리자 함수는 Task 004A에서 반영했다. 상세 규칙은 10절이다.

### 6.1 역할 정의

| 역할 | 정의 |
|------|------|
| 비로그인 | `anon`. 어떤 테이블도 직접 조회할 수 없고, 초대 미리보기 함수만 호출 가능 |
| 무관 로그인 | 로그인했지만 해당 모임·이벤트와 관계없는 사용자 |
| 모임 멤버 | `group_members`에 행이 있는 사용자 |
| 이벤트 참여자 | `event_responses`에 행이 있거나, 모임 이벤트의 모임 멤버인 사용자 |
| 주최자 | 모임은 `owner_id`, 이벤트는 `host_id`인 사용자 (모임 이벤트의 주최자는 모임 주최자) |
| 정산 대상자 | 해당 정산의 `settlement_items`에 행이 있는 사용자 |
| 관리자 | `admins`에 행이 있고 계정 상태가 `active`인 사용자. 일반 사용자 권한에 더해 관리자 함수를 호출할 수 있음 (10절) |
| 정지 계정 | `profiles.status`가 `suspended`인 사용자. 모임·이벤트 데이터를 읽거나 쓸 수 없음 (10.7절) |

### 6.2 테이블 × 역할 매트릭스

표기: S 조회, I 추가, U 수정, D 삭제. `*`는 RPC로만 가능(직접 쓰기 권한 없음). 빈 칸(—)은 불가.
모든 쓰기는 취소된 이벤트에서 응답·카풀이 막히고 정산은 허용된다 (가정 4).
정지 계정은 모든 열에서 본인 `profiles` 행 조회를 제외하고 접근할 수 없다.

| 테이블 | 비로그인 | 무관 로그인 | 모임 멤버 | 이벤트 참여자 | 주최자 | 정산 대상자 |
|--------|----------|-------------|-----------|---------------|--------|-------------|
| profiles | — | 본인 행 S, U(표시 이름·아바타) | 같음 | 같음 | 같음 | 같음 |
| admins | — | — | — | — | — | — |
| groups | — | I* (모임 만들기) | S (초대 코드 제외) | — | S, U(이름·소개), 초대 코드 재발급* | — |
| group_members | — | I* (초대 코드로 가입) | S (같은 모임, 표시 이름은 함수) | — | S | — |
| events | — | I* (이벤트 만들기, 초대 코드로 참여) | S (모임 이벤트, 초대 코드 제외) | S (초대 코드 제외) | S, U(제목·일시·장소·설명·정원*), 취소*, 초대 코드 재발급* | — |
| event_responses | — | — | — | S (같은 이벤트 전체), 본인 행 I*·U* | S | — |
| notices | — | — | S (모임 이벤트) | S | S, I (작성), U, D | — |
| carpools | — | — | S (모임 이벤트) | S, 운전자 본인 I*·D* | S | — |
| carpool_riders | — | — | S (모임 이벤트) | S, 본인 I*·D* | S | — |
| settlements | — | — | — | — | S, I*, U* | S (본인 대상 정산만) |
| settlement_accounts | — | — | — | — | S, I*, U* | S (본인 대상 정산만) |
| settlement_items | — | — | — | — | S (전원), I*·U*(대상·금액·확인·되돌림) | S (본인 행만), U*(`sent`로 표시) |

관리자 열 (일반 사용자 권한에 더해 적용)

| 테이블 | 관리자가 직접 할 수 있는 것 | 관리자 함수로만 가능한 것 |
|--------|------------------------------|----------------------------|
| profiles | 본인 행만 (일반 사용자와 동일) | 사용자 목록 조회(마스킹 이메일), 정지·해제* |
| admins | 없음 | 없음 (판별 함수만 읽음, 변경은 운영자 DB 작업) |
| events | 일반 사용자와 동일 (자기 이벤트·참여 이벤트만) | 전체 이벤트 목록 조회, 취소* |
| 그 밖의 9개 테이블 | 일반 사용자와 동일 | 건수 집계만 (장소·설명·공지·계좌·초대 코드·개별 금액 제외) |

- 관리자 전용 select 정책은 어떤 테이블에도 만들지 않는다. 관리자도 남의 모임·이벤트 내용을 직접 조회할 수 없다.
- 관리자 쓰기는 이벤트 취소(`admin_cancel_event`)와 이용 정지·해제(`admin_set_user_status`) 두 가지뿐이다.

매트릭스 설명

- 대상이 아닌 참여자에게는 정산 항목 자체를 보이지 않는다 (로드맵 제안, 확정).
- 공지는 주최자만 작성·수정·삭제한다 (수정·삭제는 2026-12-29 추가).
- 모임 이벤트의 모임 멤버는 응답 행이 없어도 이벤트와 공지·카풀 조회가 가능하다.
- 이벤트 링크로 참여해도 모임에는 자동 가입되지 않는다 (가정 2). 따라서 모임 멤버가 아닌 참여자는 `groups`를 조회할 수 없다.
- 이벤트 참여자는 타인의 응답 상태와 표시 이름만 본다. 이메일은 어떤 경로로도 볼 수 없다.

### 6.3 컬럼 단위 grant 요약

| 테이블 | select 허용 컬럼 | 직접 수정 허용 컬럼 |
|--------|------------------|---------------------|
| profiles | 본인 행 전체 | `username`, `full_name`, `avatar_url` (기존). `status`, `suspended_at`은 제외 |
| admins | 없음 (모든 권한 회수, 정책 없음) | 없음 |
| groups | `invite_code` 제외 전체 | `name`, `description`, `image_url`(예약) |
| group_members | 전체 | 없음 |
| events | `invite_code` 제외 전체 | `title`, `starts_at`, `location`, `description`, `image_url`(예약). `capacity`, `status`는 RPC |
| event_responses | 전체 | 없음 |
| notices | 전체 | 추가: `event_id`, `content` (`author_id`는 `auth.uid()` 고정). 수정: `content`만. 삭제: 행. 모두 주최자만 |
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
| 초대 미리보기(모임) | 코드를 가진 누구나, 비로그인 포함 | `get_group_invite_detail(code)`: 이름, 소개, 이미지, 멤버 수, 주최자 표시 이름과 사진. 이메일·사용자 id·초대 코드는 제외 |
| 재발급 | 해당 주최자 | `regenerate_group_invite_code`, `regenerate_event_invite_code`. 이전 코드는 즉시 무효, 기존 멤버·참여자는 유지 |
| 계좌 | 해당 정산의 대상자와 주최자 | `settlement_accounts` select 정책 |

- 모임과 이벤트 초대 코드는 같은 형식이다: `23456789ABCDEFGHJKLMNPQRSTUVWXYZ` 중 8자리이며, 만든 8자리가 모임이나 이벤트에서 이미 쓰이면 10자리를 쓴다 (`private.generate_invite_code()`). 미리보기 함수는 일치하지 않는 코드에 "사용할 수 없는 링크"만 알려 준다 (존재 여부 구분 없음).
- 일반 select grant에서 `invite_code` 컬럼을 제외했으므로, 직접 조회로는 어떤 역할도 코드를 읽을 수 없다. 관리자도 마찬가지다 (가정 8).
- 계좌번호는 미송금 안내 문구에 넣지 않는다 (PRD). 앱 로그에도 남기지 않는다.

### 6.5 판별·조회 함수

판별 함수는 정책이 재귀로 같은 테이블을 읽는 문제를 피하려고 만든다.

| 구분 | 함수 | 위치 |
|------|------|------|
| 판별 | `is_group_member(group_id)`, `is_group_owner(group_id)`, `is_event_host(event_id)`, `is_event_participant(event_id)`, `is_settlement_host(settlement_id)`, `is_settlement_target(settlement_id)`, `is_active_user()`, `is_admin()` | 외부에 노출되지 않는 스키마 (이름은 Task 012에서 확정) |
| 관리자 | `admin_get_dashboard`, `admin_list_events`, `admin_list_users`, `admin_get_stats`, `admin_cancel_event`, `admin_set_user_status` | 노출 스키마. 첫 줄에서 `is_admin()` 확인 (10.5절) |
| 이름 조회 | `list_group_members(group_id)`, `list_event_roster(event_id)` | 노출 스키마. 표시 이름과 상태만 반환, 이메일 없음 |
| 초대 | `get_invite_preview`, `get_group_invite_code`, `get_event_invite_code`, `regenerate_*`, `join_group_by_code`, `join_event_by_code` | 노출 스키마 |
| 동시성 | 5.2절 RPC | 노출 스키마 |
| 생성 | `create_group`(주최자를 멤버로 등록), `create_event`(모임 이벤트는 모임 주최자만, 응답 행 생성 없음) | 노출 스키마 |
| 정산 | `save_settlement`(정산·계좌·대상·금액을 한 번에 저장, 합계 검사), `set_remittance_status`(대상자는 `sent`, 주최자는 `confirmed`·`unpaid`) | 노출 스키마 |

조회(select) 정책의 집합 함수 (Task 030, 마이그레이션 `20261231011316`)

| 함수 | 쓰는 정책 | 같은 조건의 판별 함수 |
|------|-----------|------------------------|
| `private.my_group_ids()` | `groups`, `group_members` | `is_group_member` |
| `private.my_event_ids()` | `events`, `event_responses`, `notices` | `is_event_participant` |
| `private.my_hosted_settlement_ids()` | `settlements`, `settlement_accounts`, `settlement_items` | `is_settlement_host` |
| `private.my_target_settlement_ids()` | `settlements`, `settlement_accounts` | `is_settlement_target` |

- 판별 함수를 행마다 부르면 1,000건 규모에서 200ms를 넘어, 조회 정책은 ID 목록을 한 번만 구한다. 7.3절의 select 정책 초안은 이 방식으로 대체됐다.
- **조회 조건이 두 곳에 있다.** 판별 함수의 조건을 바꾸면 대응하는 집합 함수도 함께 바꾼다.
- 쓰기 정책, DB 함수, 보류 중인 카풀 정책은 판별 함수를 그대로 쓴다.

공통 규칙

- 모든 함수는 `security definer`와 `set search_path = ''`를 함께 쓴다. 객체는 스키마를 붙여 부른다.
- `revoke execute ... from public, anon, authenticated` 후 필요한 역할에만 `grant execute`한다. `get_invite_preview`만 `anon`에 허용한다.
- 판별 함수가 있는 스키마는 API에 노출하지 않는다. 정책이 실행되도록 `authenticated`에는 해당 스키마 `usage`와 함수 `execute`만 준다.
- 반환 컬럼을 함수 안에서 고정해, 호출자가 다른 컬럼을 요청할 수 없게 한다.
- 호출자의 계정 상태가 정지(`suspended`)이면 쓰기 함수는 `account_suspended`로 거부한다 (확정, 10.7절). 읽기도 판별 함수의 활성 계정 조건으로 막힌다.

## 7. DDL 초안

Task 012가 `supabase/migrations/`에 새 파일로 옮겨 쓰는 초안이다. 이 문서에서는 파일을 만들거나 적용하지 않는다.

읽기 전 알아둘 점

- 9절의 추천안을 전제로 쓴 초안이다. 결정이 바뀌면 해당 줄을 함께 고친다.
- `status`, `suspended_at`, `admins`, 관리자 함수는 Task 004A에서 추가했다 (10절). 적용은 기본 테이블(Task 012)과 관리자(Task 012A) 마이그레이션으로 나눠도 된다. `image_url`은 로드맵대로 기본 테이블에 포함했다.
- 컬럼 단위 `select` 권한을 쓰므로 클라이언트는 `select('*')`를 쓸 수 없다. `invite_code` 권한이 없어 오류가 난다. 조회 코드는 컬럼을 직접 적는다.
- 오류 코드 문자열(`event_full` 등)은 Task 012에서 앱 상수와 맞춘다.
- 적용 현황 (Task 012, 범위 A): 7.1(`admins`와 `profiles` alter 제외), 7.2(판별 함수 6종, 활성 계정 조건·`is_active_user`·`is_admin` 제외), 7.3(RLS는 테이블 생성 직후 활성화, `admins`·`profiles` 정책 교체 제외)을 마이그레이션 3개로 적용했다. 7.4~7.5의 RPC와 관리자 구조는 기능 Task와 Task 012A에서 새 마이그레이션으로 추가한다. 가입 트리거는 `raw_user_meta_data`의 `display_name` 키를 읽는다.
- 적용 현황 (Task 012A): 7.1의 `profiles` alter와 `admins`, 7.2의 `is_active_user`·`is_admin`과 판별 함수 6종의 활성 계정 조건, 7.3의 `profiles_update_own` 교체, 7.5의 관리자 함수 6종을 마이그레이션 4개(`add_admin_structure`, `apply_active_user_condition`, `create_admin_functions`, `block_suspended_settlement_items`)로 적용했다. 설계와 달라진 점은 다음과 같다.
  - `private.is_admin()`은 `authenticated`에도 실행 권한을 주지 않는다. 관리자 함수(소유자 권한) 안에서만 호출하기 때문이다. `private.is_active_user()`만 정책 평가를 위해 `authenticated`에 부여한다.
  - 보조 함수 `private.mask_email`, `private.delta_percent`를 추가했다. 어떤 역할에도 실행 권한을 주지 않는다.
  - 조회 함수의 페이지 크기는 기본 20, 상한 100이고 `p_limit` 1 미만은 1로, `p_offset` 음수는 0으로 보정한다.
  - `admin_get_dashboard()`는 단일 행(총 이벤트·총 사용자·새 이벤트의 값과 증감률, 진행 이벤트 수), `admin_get_stats()`는 월별 추이만 `jsonb`이고 나머지는 컬럼이다. 월 경계는 UTC다.
  - 권한 테스트에서 정지 계정이 본인 `settlement_items` 행을 읽는 결함을 발견해 7.3의 `settlement_items_select`에 활성 계정 조건을 더했다.
- 적용 현황 (Task 015): 5.2의 모임 함수를 마이그레이션 2개(`create_group_functions`, `add_group_invite_check`)로 적용했다. 모두 `security definer`, `search_path` 빈 값이고 오류 코드는 `forbidden`, `invalid_input`, `invalid_code` 세 가지다.
  - `create_group(p_name, p_description)`: 모임과 주최자 멤버를 한 번에 만들고 모임 id를 반환. 이름·소개는 앞뒤 공백을 지우고 길이를 검사(1~50자, 500자 이하). 초대 코드는 컬럼 기본값(난수)
  - `join_group_by_code(p_code)`: 코드가 맞으면 가입하고 모임 id를 반환. 이미 멤버여도 오류 없이 같은 id를 반환. 코드가 없거나 틀리면 `invalid_code`
  - `get_group_invite_code(p_group_id)`, `regenerate_group_invite_code(p_group_id)`: 주최자만. 재발급은 단일 update라 이전 코드가 즉시 무효이고 멤버는 유지
  - `list_group_members(p_group_id)`: 같은 모임 멤버만. `user_id`, `display_name`, `is_owner`만 반환하고 이메일은 반환하지 않음
  - `is_group_invite_code(p_code)`: 설계에 없던 함수. 초대 화면이 가입 버튼을 보여 줄지 정하려고 추가했고 true/false만 반환한다. 비로그인(`anon`)도 호출할 수 있다. 이벤트 초대 미리보기와 호출 제한 방식은 Task 017에서 `get_invite_preview`와 함께 결정한다
  - 이 함수들은 `authenticated`가 실행할 수 있는 `security definer`라 보안 권고(0029)에 경고로 나타난다. 의도한 것이며 함수 안에서 호출자를 검사한다.
- 적용 현황 (Task 015 후속): `short_invite_code_and_delete_group`. 모임 초대 코드의 기본값과 재발급은 `private.generate_invite_code()`(`23456789ABCDEFGHJKLMNPQRSTUVWXYZ` 중 8자리)를 쓴다. 3절의 `replace(gen_random_uuid()::text, '-', '')` 초안은 이벤트에만 남아 있다. `delete_group(p_group_id)`는 주최자만 호출하며 이벤트가 있으면 `group_has_events`로 거부하고, 멤버 행은 cascade로 지운다. 모임 이름·소개 수정은 함수 없이 `groups_update` 정책과 컬럼 grant를 쓴다.
- 적용 현황 (Task 015 후속 2): 로그인 사용자용 `get_group_invite_detail`을 추가했다가(`add_group_invite_detail`), 초대 화면은 누구에게나 모임 정보를 보여 주지 않기로 해 삭제했다(`drop_group_invite_detail`). 현재 초대 화면이 쓰는 함수는 `is_group_invite_code`와 `join_group_by_code`뿐이다.
- 적용 현황 (Task 015 후속 3): 함수 변경 없음. `join_group_by_code`를 초대 화면의 버튼에 더해 초대에서 온 로그인 제출과 메일 확인 직후에도 호출한다. 주소를 여는 것만으로는 가입되지 않는다
- 적용 현황 (Task 015 후속 4): `add_public_group_invite_detail`. 모임 정보를 로그인 전에도 보여 주기로 해(기존 가정 1 변경) `get_group_invite_detail`을 `anon`, `authenticated`에 열었다. 틀린 코드는 0행이다. 링크가 퍼지면 코드를 재발급해 차단한다
- 적용 현황 (Task 016): `create_event_functions`. `create_event`, `update_event`, `cancel_event`를 추가했고 `authenticated`만 실행한다. `events`의 `title`, `starts_at`, `location`, `description` 직접 update 권한을 회수해 6절의 직접 수정 대신 함수를 쓴다(`image_url`만 유지). 오류 코드는 `forbidden`, `invalid_input`, `starts_in_past`, `capacity_below_attending`, `already_cancelled`, `not_cancellable`이다. 과거 일시 생성·변경, 취소된 이벤트 수정, 시작한 이벤트 취소를 거부한다
- 적용 현황 (Task 017): `add_event_invite_functions`로 `get_invite_preview`(`anon`, `authenticated`), `join_event_by_code`, `get_event_invite_code`, `regenerate_event_invite_code`(`authenticated`)를 추가했다. `join_event_by_code`는 주최자와 모임 멤버에게는 응답 행을 만들지 않고, 취소·지난 이벤트도 참여를 허용한다. 이어서 `drop_group_invite_check`로 `is_group_invite_code`를 삭제했다. 위의 Task 015 항목에 적힌 `is_group_invite_code`는 더 이상 없다.
- 적용 현황 (Task 018·019): `add_event_response_functions`로 `set_event_response`, `list_event_attendance`를, `add_notice_functions`로 `notices_content_not_blank` 제약과 `list_event_notices`를 추가했다(모두 `authenticated`만 실행). 7.4절 골격과 달리 좌석·차량 해제는 넣지 않았고(Task 021), 볼 수 없는 이벤트는 `event_not_found`, 비로그인·정지 계정의 응답 저장은 `forbidden`이다.
- 적용 현황 (Task 019 후속): `allow_notice_update_delete`로 `notices`의 `content` 수정과 행 삭제를 허용했다. `notices_update`, `notices_delete` 정책은 `private.is_event_host`로 주최자만 통과시킨다. 취소된 이벤트에서도 허용한다.
- 적용 현황 (Task 022): `add_save_settlement_function`으로 `save_settlement(event_id, settlement_id, title, total, bank, account_number, holder, targets)`(`authenticated`만 실행)와 `private.check_settlement_targets`를 추가했다. `settlement_id`가 null이면 생성, 아니면 수정이다. 주최자만 호출할 수 있고 취소된 이벤트도 허용한다. 수정으로 금액이 바뀐 대상만 `unpaid`로 되돌린다. 조회 함수는 두지 않고 기존 select 정책을 쓴다. 오류 코드는 `forbidden`, `event_not_found`, `settlement_not_found`, `invalid_title`, `invalid_total`, `invalid_account`, `no_target`, `invalid_target`, `over_total`이다.
- 적용 현황 (Task 023): `add_set_remittance_status_function`으로 `set_remittance_status(settlement_id, user_id, status, amount)`(`authenticated`만 실행)를 추가했다. 허용 전환은 대상자 본인의 `unpaid`→`sent`, 주최자의 `sent`→`confirmed`와 `sent`·`confirmed`→`unpaid`뿐이다. `amount`가 현재 금액과 다르면 거부한다. 취소된 이벤트도 허용한다. 오류 코드는 `forbidden`, `invalid_status`, `item_not_found`, `amount_changed`, `invalid_transition`이다.
- 적용 현황 (Task 017 후속): `unify_invite_code_format`. 이벤트 초대 코드의 기본값과 재발급도 `private.generate_invite_code()`를 쓰고, 기존 이벤트 코드는 새 형식으로 바꿨다(이전 이벤트 링크 무효, 참여자 유지). 난수 생성은 `private.random_invite_code(p_length)`로 분리했다. 코드 모양으로는 종류를 알 수 없어 앱은 `get_invite_preview`의 `kind`로 판별한다. 3절과 7.1의 `replace(gen_random_uuid()::text, '-', '')` 초안은 더 이상 쓰지 않는다.
- 적용 현황 (Task 026): `add_display_name_checks`로 `profiles_full_name_not_blank` 제약과 `profiles_keep_display_name` 트리거(`private.reject_display_name_removal`)를 추가했다. 공백만 있는 이름은 거부하고, 있던 이름을 `null`로 비우는 update는 `display_name_required`로 거부한다. 이름 없는 가입의 `null` insert는 허용한다. 저장은 함수 없이 `profiles_update_own` 정책과 컬럼 grant를 쓴다.
- 적용 현황 (Task 025): `revoke_image_column_update`로 `groups.image_url`, `events.image_url`, `profiles.avatar_url`의 `authenticated` 직접 update 권한을 회수했다(위 6절 표와 7.3절 초안의 해당 컬럼은 더 이상 수정할 수 없다). 업로드 기능이 없어 앱에는 쓰는 곳이 없다. 앱은 읽을 때도 `lib/data/image-url.ts`로 저장소 공개 경로만 통과시킨다. 내 홈 조회는 새 함수 없이 RLS와 컬럼 grant를 쓴다.
- 적용 현황 (Task 027A): `add_is_current_user_admin`으로 `is_current_user_admin()`(`authenticated`만 실행)을 추가했다. 호출자 본인의 관리자 여부만 boolean으로 돌려주며 앱이 메뉴를 그릴 때 쓴다. 데이터 차단은 각 관리자 함수의 `private.is_admin()`이 맡는다.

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

-- 계정 상태 (Task 004A): profiles는 기존 테이블이라 새 마이그레이션에서 alter
alter table public.profiles
  add column status text not null default 'active'
    check (status in ('active', 'suspended')),
  add column suspended_at timestamptz,
  add constraint profiles_suspended_at_check
    check ((status = 'suspended') = (suspended_at is not null));

-- 관리자 목록 (Task 004A, 11번째 테이블)
create table public.admins (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  granted_at timestamptz not null default now()
);
```

### 7.2 판별 함수 (외부 비노출 스키마)

```sql
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- 정지되지 않은 계정인지 확인. 아래 판별 함수가 모두 이 조건을 포함한다 (10.7절)
create function private.is_active_user()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.status = 'active'
  )
$$;

-- 관리자인지 확인. 토큰의 값이 아니라 매번 admins를 조회한다 (10.8절)
create function private.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    join public.profiles p on p.id = a.user_id
    where a.user_id = (select auth.uid()) and p.status = 'active'
  )
$$;

create function private.is_group_member(p_group_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.group_members gm
    where gm.group_id = p_group_id and gm.user_id = (select auth.uid())
  ) and private.is_active_user()
$$;

create function private.is_group_owner(p_group_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.groups g
    where g.id = p_group_id and g.owner_id = (select auth.uid())
  ) and private.is_active_user()
$$;

create function private.is_event_host(p_event_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.events e
    where e.id = p_event_id and e.host_id = (select auth.uid())
  ) and private.is_active_user()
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
  ) and private.is_active_user()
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
  ) and private.is_active_user()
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
  using (
    private.is_settlement_host(settlement_id)
    or (user_id = (select auth.uid()) and private.is_active_user())
  );

-- 관리자 목록 (Task 004A): RLS를 켜고 정책을 만들지 않는다. 클라이언트는 읽기·쓰기 모두 불가
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant all on public.admins to service_role;

-- profiles의 기존 수정 정책에 활성 계정 조건 추가 (정지 계정은 쓰기 불가).
-- 수정 가능 컬럼은 기존 grant(username, full_name, avatar_url)로 유지되므로
-- status와 suspended_at은 클라이언트가 바꿀 수 없다
drop policy profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id and private.is_active_user())
  with check ((select auth.uid()) = id and private.is_active_user());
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
  if not private.is_active_user() then
    raise exception 'account_suspended';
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

### 7.5 관리자 함수 골격

모든 관리자 함수는 첫 줄에서 `private.is_admin()`을 확인한다. 아래 두 쓰기 함수만 골격을 둔다.

```sql
-- 관리자 이벤트 취소 (예정 이벤트만)
create function public.admin_cancel_event(p_event_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_event public.events%rowtype;
begin
  if not private.is_admin() then
    raise exception 'forbidden';
  end if;

  select * into v_event from public.events where id = p_event_id for update;
  if not found then
    raise exception 'event_not_found';
  end if;
  if v_event.status = 'cancelled' then
    raise exception 'already_cancelled';
  end if;
  if v_event.starts_at <= now() then
    raise exception 'not_cancellable';
  end if;

  update public.events set status = 'cancelled' where id = p_event_id;
end;
$$;

-- 이용 정지·해제. 본인과 다른 관리자는 대상이 될 수 없다
create function public.admin_set_user_status(p_user_id uuid, p_status text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_current text;
begin
  if not private.is_admin() then
    raise exception 'forbidden';
  end if;
  if p_status not in ('active', 'suspended') then
    raise exception 'invalid_status';
  end if;

  select status into v_current from public.profiles where id = p_user_id for update;
  if not found then
    raise exception 'user_not_found';
  end if;
  if p_user_id = (select auth.uid()) then
    raise exception 'cannot_target_self';
  end if;
  if exists (select 1 from public.admins where user_id = p_user_id) then
    raise exception 'cannot_target_admin';
  end if;
  if v_current = p_status then
    raise exception 'same_status';
  end if;

  update public.profiles
  set status = p_status,
      suspended_at = case when p_status = 'suspended' then now() else null end
  where id = p_user_id;
end;
$$;

revoke execute on function public.admin_cancel_event(uuid) from public, anon;
revoke execute on function public.admin_set_user_status(uuid, text) from public, anon;
grant execute on function public.admin_cancel_event(uuid) to authenticated;
grant execute on function public.admin_set_user_status(uuid, text) to authenticated;

-- 조회 함수 4종의 본문은 Task 012A에서 작성해 적용했다 (반환 컬럼은 10.4, 10.5절).
-- 실제 본문은 supabase/migrations/20261226045323_create_admin_functions.sql을 따른다.
--   admin_get_dashboard()                         -> 집계 카드 4종 (단일 행)
--   admin_list_events(p_limit int, p_offset int)  -> 이벤트 행
--   admin_list_users(p_limit int, p_offset int)   -> 사용자 행 (이메일은 함수 안에서 마스킹)
--   admin_get_stats()                             -> 월별 추이(jsonb), 단계별 수, 모임 수, 미송금 수
```

### 7.6 작성 때 확인할 점

- 위 SQL은 이 문서에서 실행하지 않았다. Task 012에서 적용 전 문법과 정책을 확인하고, 적용은 사용자 승인 후에 한다.
- 적용 뒤 `get_advisors`로 보안 권고를 확인하고, `database.types.ts`를 도구로 다시 생성한다.
- 미리보기 함수는 `anon`에 열리지만 호출 제한은 두지 않기로 했다 (Task 017). 초대 코드는 모임·이벤트 모두 8자리(약 40비트)라 모임과 이벤트가 많아지면 대입될 여지가 있다. 이벤트 코드를 맞힌 로그인 사용자는 그 이벤트에 참여해 장소·설명 등을 볼 수 있으므로, 운영 전에 제한 방식을 다시 검토한다.

## 8. PRD 가정 대응

| 번호 | 가정 | DB에서 반영하는 방법 | 관련 Task |
|------|------|----------------------|-----------|
| 1 | 비로그인 모임 초대도 모임 정보를 표시 (2026-12-28 변경) | `get_invite_preview`는 종류만, `get_group_invite_detail`이 모임 정보를 반환 | 007, 017 |
| 2 | 이벤트 링크 참여는 모임에 자동 가입하지 않음 | `join_event_by_code`가 `group_members`를 건드리지 않음. 모임 비멤버는 `groups` 조회 불가 | 017 |
| 3 | 정원은 현재 참석 인원보다 줄일 수 없음 | `update_event`가 이벤트 행을 잠근 뒤 `attending` 수와 비교 | 016, 018 |
| 4 | 취소된 이벤트는 응답·카풀 불가, 정산은 허용 | 응답·카풀 RPC가 `cancelled`에서 거부. 정산 함수는 상태를 검사하지 않음 | 018, 020, 023, 025 |
| 5 | 균등 분할 내림, 합계는 총액 이하 | 분할 계산은 앱이 하고, DB는 `amount` 범위와 정산 저장 함수의 합계 검사만 담당 | 022, 024 |
| 6 | 주최자는 미송금으로 되돌릴 수 있음 | 정산 상태 변경 함수가 주최자의 `unpaid` 복귀를 허용 | 023 |
| 7 | 이벤트 생성 후 가입한 멤버도 명단에 포함 | 명단을 현재 `group_members`와 `event_responses`로 조회 시점에 계산 (저장하지 않음) | 025, 027 |
| 8 | 관리자는 집계·표시 이름·마스킹 이메일·가입일만 봄 | 관리자 전용 select 정책을 만들지 않고, 관리자 함수(10.5절)가 마스킹 이메일과 건수만 반환. 구현은 012A | 004A, 012A, 027A |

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
| 14 | 공지 수정·삭제 | 주최자 수정·삭제 허용 (2026-12-29 변경, PRD에는 없음) | 허용하지 않음 | 확정 |
| 15 | 정산 삭제 | 허용하지 않음(PRD에 없음). 잘못 만든 정산은 수정으로 처리 | 주최자 삭제 허용 | Task 022 전 |
| 16 | 관리자 저장 방식 | 별도 `admins` 테이블 (사용자 선택, 추천안은 `profiles.role` 컬럼이었음) | `profiles.role` 컬럼 | Task 012A |
| 17 | 정지 계정 차단 | `profiles.status` 기준으로 DB가 거부하고 서버 요청 때 검사 (Auth 차단 미사용) | Supabase Auth 사용자 차단, 비밀번호 로그인 훅 | Task 012A |
| 18 | 관리자 행동 기록 | `profiles.suspended_at`만 저장 | 기록 없음, 사유 컬럼, 감사 로그 테이블 | Task 012A |
| 19 | 정지 계정의 읽기 차단 | 판별 함수에 활성 계정 조건을 넣어 읽기도 차단 (본인 `profiles` 행은 읽기 가능). (확정) | 쓰기만 차단 | Task 012A |

## 10. 관리자 설계 (Task 004A)

관리자 화면(F013)을 위한 설계다. 1~9절에는 이 절의 결정이 반영되어 있다(ERD, 3.1·3.12, 4.2, 6절, 7절, 8·9절). 이 절도 설계만 담으며 DB는 변경하지 않는다.

### 10.1 확정 결정

2026-12-26 사용자 검토에서 확정했다.

| 항목 | 결정 | 이유 |
|------|------|------|
| 관리자 저장 방식 | 별도 관리자 목록 테이블 `admins` | 사용자 선택. 추천안(`profiles.role`)과 다르며 권한 분리를 우선함 |
| 정지 계정 차단 | `profiles.status`를 단일 기준으로 삼아 DB에서 거부하고, 서버 요청 때 검사 | 서비스 키가 필요 없고 상태가 한 곳뿐 |
| 행동 기록 | `profiles.suspended_at`만 저장 | 관리자 쓰기가 2종뿐이라 최소 추적으로 충분 |

### 10.2 저장 구조

`admins` 테이블 (11번째 테이블, PRD의 10개 범위 밖)

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| user_id | uuid | 아니오 | | PK, FK `profiles.id`, on delete cascade |
| granted_at | timestamptz | 아니오 | `now()` | 지정 시각 |

`profiles` 추가 컬럼

| 필드 | 타입 | null | 기본값 | 비고 |
|------|------|------|--------|------|
| status | text | 아니오 | `active` | `active`, `suspended` |
| suspended_at | timestamptz | 예 | | 정지 시각. `(status = 'suspended') = (suspended_at is not null)` check |

- `profiles.role` 컬럼은 만들지 않는다. 앱의 역할 값(`user`, `admin`)은 `admins`에 행이 있는지로 파생한다. 앱 타입은 그대로 두고 데이터 계층에서 변환한다.
- 이미지 컬럼 3종: `profiles.avatar_url`(기존), `groups.image_url`, `events.image_url`(7.1절 반영). 업로드 기능은 범위 밖이다.
- `admins`에는 모든 클라이언트 권한을 주지 않는다 (10.8절).

### 10.3 최초 관리자 지정

앱 화면에는 역할을 바꾸는 기능을 만들지 않는다. 지정과 해제는 운영자가 DB에서만 한다.

| 단계 | 내용 |
|------|------|
| 1 | 대상이 가입·인증을 마친 사용자인지 확인하고 `profiles.id`를 조회한다 |
| 2 | Supabase SQL 편집기에서 `insert into public.admins (user_id) values ('00000000-0000-0000-0000-000000000000')` 형태로 추가한다 (예시는 더미 값) |
| 3 | `select` 로 행이 생겼는지 확인한다 |
| 4 | 해제는 같은 방법으로 `delete`한다. 해제 즉시 권한을 잃는다 |

- 실행은 사용자 승인 후에만 한다 (프로젝트의 쓰기 SQL 승인 규칙).
- 지정·해제 날짜와 대상은 운영자가 별도로 기록한다. 이 설계는 관리자 지정 이력 테이블을 두지 않는다.

### 10.4 관리자 조회 범위

관리자는 기본 테이블을 직접 조회할 수 없고, 10.5절 함수가 돌려주는 제한된 값만 본다. 관리자 전용 select 정책은 만들지 않는다.

| 구분 | 볼 수 있는 값 |
|------|---------------|
| 집계 | 총 이벤트, 총 사용자, 진행 이벤트, 이번 달 신규 이벤트(전월 대비 증감률 포함), 월별 추이 6개월, 이벤트 단계별 수, 모임 수, 미송금 수(건수만) |
| 이벤트 목록 | 제목, 일시, 생성일, 썸네일, 단계(예정·종료·취소), 주최자 표시 이름, 모임 이름, 참석 수, 정원, 취소 가능 여부 |
| 사용자 목록 | 표시 이름, 마스킹 이메일, 아바타, 계정 상태, 역할, 가입일, 모임 수, 이벤트 수, 본인 여부, 정지 가능 여부 |

관리자에게도 숨기는 항목 (PRD 가정 8)

| 항목 | 처리 |
|------|------|
| 이메일 원문 | 함수 안에서 마스킹해 반환. 앱 서버에도 원문이 넘어오지 않음 |
| 계좌(은행, 번호, 예금주) | 반환하지 않음 |
| 초대 코드(모임·이벤트) | 반환하지 않음 |
| 휴대폰 번호 | 서비스가 수집하지 않으며, 이후 수집해도 관리자 응답에 넣지 않음 |
| 이벤트 장소·설명, 공지 내용, 개별 정산 금액, 개별 응답 명단 | 반환하지 않음 (건수·요약만) |

### 10.5 관리자 함수

공통 규칙

- 모든 함수는 `security definer`와 `set search_path = ''`를 쓰고, 첫 줄에서 `private.is_admin()`을 확인한다. 아니면 `forbidden`으로 거부한다. 비로그인도 같다.
- `revoke execute ... from public, anon` 후 `authenticated`에만 부여한다. 일반 사용자가 호출해도 함수 안 검사로 거부된다.
- 반환 컬럼은 함수 안에서 고정한다. 반환 값은 앱의 관리자 응답 타입(`AdminCards`, `AdminEventRow`, `AdminUserRow`, `AdminStats`)과 필드가 같고, DB는 snake_case, 앱은 camelCase로 변환한다.
- 호출자는 `auth.uid()`로만 확인하며 인자로 받지 않는다.
- 역할 판별은 JWT에 담긴 값이 아니라 매번 `admins` 조회로 한다.

| 함수 | 입력 | 반환 | 비고 |
|------|------|------|------|
| `admin_get_dashboard()` | 없음 | 집계 카드 4종(값과 전월 대비 증감률) | 최근 이벤트·사용자는 아래 목록 함수의 `p_limit`로 가져와 앱이 조합 |
| `admin_list_events(p_limit, p_offset)` | 페이지 크기, 시작 위치 | 이벤트 행 (10.4절 항목) | 최신 생성순. 페이지 크기 상한을 둔다 |
| `admin_list_users(p_limit, p_offset)` | 페이지 크기, 시작 위치 | 사용자 행 (10.4절 항목) | 가입 최신순. 마스킹은 함수 안에서 처리 |
| `admin_get_stats()` | 없음 | 월별 추이, 단계별 수, 모임 수, 미송금 수 | 건수만 반환 |
| `admin_cancel_event(p_event_id)` | 이벤트 ID | 없음 | 쓰기 1 |
| `admin_set_user_status(p_user_id, p_status)` | 사용자 ID, `active` 또는 `suspended` | 없음 | 쓰기 2 |
| `admin_restore_event(p_event_id)` | 이벤트 ID | 없음 | 쓰기 3 (Task 027B 후속) |

계산 규칙 (앱의 더미 구현과 같게 맞춘다)

- 이벤트 단계: `status`가 `cancelled`면 취소, 시작 시각이 지났으면 종료, 아니면 예정.
- 취소 가능 여부: 예정 이벤트만.
- 모임 수: 해당 사용자의 `group_members` 행 수. 이벤트 수: 해당 사용자가 응답 행을 가진 서로 다른 이벤트 수.
- 정지 가능 여부: 호출자 본인이 아니고, 대상이 관리자가 아닐 때.
- 이메일 마스킹: 앞 두 글자와 별표 3개와 도메인. `@`가 없거나 맨 앞이면 별표 3개만. 앱의 마스킹 함수와 같은 결과여야 한다.

### 10.6 관리자 쓰기 거부 규칙

관리자 쓰기는 이벤트 취소·복구와 이용 정지·해제뿐이다. 그 외 데이터 수정은 허용하지 않는다.

`admin_cancel_event`

| 거부 조건 | 오류 코드 |
|-----------|-----------|
| 호출자가 관리자가 아님 | `forbidden` |
| 이벤트가 없음 | `event_not_found` |
| 이미 취소됨 | `already_cancelled` |
| 예정이 아님(이미 종료) | `not_cancellable` |

- 효과: `events.status`를 `cancelled`로 바꾼다. 응답·카풀 변경 불가와 정산 계속 처리 가능 규칙은 주최자 취소와 같다 (가정 4).
- 주최자에게는 이벤트 상세의 "취소됨" 표시로 드러난다. 알림은 MVP에서 제외한다.

`admin_restore_event`

| 거부 조건 | 오류 코드 |
|-----------|-----------|
| 호출자가 관리자가 아님 | `forbidden` |
| 이벤트가 없음 | `event_not_found` |
| 취소 상태가 아님 | `not_cancelled` |
| 시작 시각이 지남 | `not_restorable` |

- 효과: `events.status`를 `scheduled`로 되돌린다. 취소 때 지우지 않은 응답·카풀·정산은 그대로 다시 쓴다. 주최자가 취소한 이벤트도 복구할 수 있다(취소 주체는 저장하지 않는다).

`admin_set_user_status`

| 거부 조건 | 오류 코드 |
|-----------|-----------|
| 호출자가 관리자가 아님 | `forbidden` |
| 상태 값이 `active`, `suspended`가 아님 | `invalid_status` |
| 대상 사용자가 없음 | `user_not_found` |
| 대상이 호출자 본인 | `cannot_target_self` |
| 대상이 다른 관리자 | `cannot_target_admin` |
| 이미 같은 상태 | `same_status` |

- 효과: `status`를 바꾸고, 정지하면 `suspended_at`에 현재 시각을, 해제하면 null을 넣는다.
- 정지해도 모임·이벤트·응답 데이터는 지우지 않는다. 해제하면 그대로 돌아온다.
- 관리자는 정지할 수 없으므로 마지막 관리자가 정지로 사라지는 경우는 없다. 관리자 해제는 DB에서만 가능하다.

### 10.7 정지 계정 처리

기준은 `profiles.status` 하나다. Supabase Auth의 사용자 차단 기능은 쓰지 않는다. 서비스 키가 필요하고 상태가 두 곳이 되기 때문이다.

| 계층 | 처리 |
|------|------|
| DB 쓰기 | 모든 쓰기 RPC와 직접 쓰기 정책이 활성 계정(`private.is_active_user()`)인지 확인하고, 정지면 `account_suspended`로 거부 (6.5절의 예약 규칙 확정) |
| DB 읽기 | 판별 함수 5종(7.2절)에 활성 계정 조건을 더해 정지 계정은 모임·이벤트 데이터를 읽지 못한다. 본인 `profiles` 행은 정지 안내를 위해 읽을 수 있다 |
| 앱 서버 | 요청 때 `profiles.status`를 확인하고, 정지면 로그아웃시킨 뒤 정지 안내와 함께 로그인 화면으로 보낸다. 세션 갱신(`getClaims`) 흐름은 그대로 두고 그 뒤에 검사를 더한다 |
| 해제 | `status`를 `active`로 바꾸면 즉시 복구된다 |

- 이미 발급된 로그인 토큰은 만료 전까지 유효하지만, DB 검사가 있어 정지 직후에도 쓰기와 읽기가 막힌다.
- 요청마다 조회하는 부담은 측정한 뒤 적용 범위를 정한다 (Task 012A 이후).
- 적용 현황 (Task 027B): 앱 서버 검사는 `proxy`의 `GET` 요청에만 둔다. Server Action(`POST`)은 리다이렉트하면 응답이 깨지고 쓰기는 DB가 거부하기 때문이다. 상태 조회에 실패하면 통과시킨다. 조회 부담은 아직 측정하지 않았다.
- 적용 현황 (Task 027B 후속): 열어 둔 화면은 브라우저에서 클릭·폼 제출 때 본인 `profiles.status`를 확인하고, 정지면 로그아웃 후 정지 안내 로그인 화면으로 보낸다(`lib/hooks/use-suspended-guard.ts`). 화면 처리일 뿐이며 차단은 DB가 맡는다.

### 10.8 권한 상승 차단

| 위협 | 차단 방법 |
|------|-----------|
| 일반 사용자가 스스로 관리자가 됨 | `admins`에 대한 모든 클라이언트 권한을 회수하고 RLS를 켠 채 정책을 만들지 않는다. 쓰기는 운영자의 DB 작업만 가능 |
| 일반 사용자가 스스로 정지를 풂 | `profiles` 수정 grant를 기존 3개 컬럼(`username`, `full_name`, `avatar_url`)으로 유지하고 `status`, `suspended_at`은 제외 |
| 관리자 함수를 일반 사용자가 호출 | 함수 첫 줄의 `private.is_admin()` 검사와 `execute` 권한 회수 |
| 관리자가 다른 관리자를 정지 | 10.6절 거부 규칙 |
| 판별 함수 직접 호출 | `private` 스키마는 API에 노출하지 않음 (6.5절) |
| 토큰의 역할 값 변조 | 역할을 토큰에 담지 않고 매번 `admins`를 조회 |

`private.is_admin()`은 `admins`에 행이 있고 `profiles.status`가 `active`인 경우에만 참이다. 7.2절의 판별 함수와 같은 방식(`security definer`, `search_path` 고정, `execute` 회수)으로 만든다.

### 10.9 후속 반영 목록

| 대상 | 내용 | 시점 |
|------|------|------|
| 이 문서 1~9절 | `role` 표기를 `admins` 파생으로 고치고 `status`·`suspended_at`·`admins`를 ERD, 3절, 4절, 6절, 7절에 반영 | 완료 (004A-4) |
| ROADMAP 004A·012A | 저장 방식을 "별도 관리자 목록"으로 고쳐 적음 | 004A-5 |
| Task 012A | `admins`, `status`, `suspended_at`, 관리자 함수, `is_active_user` 적용 | 구현 단계 |
| 앱 데이터 계층 | `admins` 행 유무를 역할 값으로 변환 | Task 027A |
| 앱 서버 | 요청 시 정지 검사와 정지 안내 화면 | Task 012A 이후 |
