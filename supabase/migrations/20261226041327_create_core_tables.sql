-- Task 012: 핵심 테이블 10개와 제약, 인덱스 (설계: docs/DATABASE.md 3·4·7.1절)
-- 새 테이블은 기본 권한으로 잠깐 노출될 수 있으므로, 이 파일 끝에서 RLS를 켜고 권한을 회수한다.
-- 정책과 컬럼 단위 grant는 다음 마이그레이션(create_access_control)에서 추가한다.
-- 관리자 구조(admins, profiles.status)는 Task 012A 범위라 포함하지 않는다.

-- 모임
create table public.groups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete restrict,
  name text not null check (char_length(name) between 1 and 50),
  description text check (description is null or char_length(description) <= 500),
  -- 추측할 수 없는 난수. 일반 조회에서는 컬럼 권한으로 제외한다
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

-- 참석 응답. unanswered는 단독 이벤트의 링크 참여자를 기록하기 위해 저장한다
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

-- 등록 차량. 이벤트당 운전자 1대
create table public.carpools (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  driver_id uuid not null references public.profiles (id) on delete restrict,
  seat_count integer not null check (seat_count between 1 and 8),
  departure_place text not null check (char_length(departure_place) between 1 and 100),
  departure_at timestamptz not null,
  created_at timestamptz not null default now(),
  -- 탑승 행의 이벤트가 차량의 이벤트와 같음을 복합 외래키로 보장하기 위한 유일 제약
  unique (id, event_id),
  unique (event_id, driver_id)
);

-- 탑승 좌석. (event_id, user_id) 기본 키가 이벤트당 1인 1좌석을 보장한다
create table public.carpool_riders (
  event_id uuid not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  carpool_id uuid not null,
  primary key (event_id, user_id),
  foreign key (carpool_id, event_id)
    references public.carpools (id, event_id) on delete cascade
);
create index carpool_riders_carpool_idx on public.carpool_riders (carpool_id);

-- 정산. 차량이 해제되어도 정산은 유지하고 carpool_id만 비운다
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

-- 입금 계좌. 정산당 1건
create table public.settlement_accounts (
  settlement_id uuid primary key references public.settlements (id) on delete cascade,
  bank_name text not null check (char_length(bank_name) between 1 and 30),
  account_number text not null check (account_number ~ '^[0-9-]{5,30}$'),
  account_holder text not null check (char_length(account_holder) between 1 and 50)
);

-- 정산 대상자. 주최자 본인 몫은 행을 만들지 않는다
create table public.settlement_items (
  settlement_id uuid not null references public.settlements (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount integer not null check (amount between 0 and 10000000),
  status text not null default 'unpaid' check (status in ('unpaid', 'sent', 'confirmed')),
  primary key (settlement_id, user_id)
);
create index settlement_items_user_idx on public.settlement_items (user_id);

-- 정책이 생기기 전에는 아무도 접근하지 못하도록 먼저 잠근다 (service_role은 RLS를 우회)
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

grant all on public.groups, public.group_members, public.events,
  public.event_responses, public.notices, public.carpools, public.carpool_riders,
  public.settlements, public.settlement_accounts, public.settlement_items
  to service_role;
