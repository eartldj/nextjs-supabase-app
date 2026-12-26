-- Task 012: 판별 함수, 컬럼 단위 grant, RLS 정책 (설계: docs/DATABASE.md 6·7.2·7.3절)
-- 선행: create_core_tables 마이그레이션 (테이블 생성과 RLS 활성화는 그 파일에서 끝났다)
--
-- Task 012A 인계 사항
--   - 아래 판별 함수는 정지 계정 조건 없이 시작한다. 012A가 profiles.status와
--     private.is_active_user()를 만든 뒤 create or replace로 각 함수에
--     "and private.is_active_user()"를 더한다 (docs/DATABASE.md 7.2절).
--   - 함수를 만들면 기본으로 모두에게 실행 권한이 붙는다. 012A에서 만드는 함수는
--     만든 직후 "revoke execute ... from public, anon"을 직접 실행하고 필요한 역할에만 부여한다.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- 모임 멤버인지 확인
create function private.is_group_member(p_group_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.group_members gm
    where gm.group_id = p_group_id and gm.user_id = (select auth.uid())
  )
$$;

-- 모임 주최자인지 확인
create function private.is_group_owner(p_group_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.groups g
    where g.id = p_group_id and g.owner_id = (select auth.uid())
  )
$$;

-- 이벤트 주최자인지 확인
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

-- 정산이 속한 이벤트의 주최자인지 확인
create function private.is_settlement_host(p_settlement_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.settlements s
    where s.id = p_settlement_id and private.is_event_host(s.event_id)
  )
$$;

-- 정산 대상자인지 확인
create function private.is_settlement_target(p_settlement_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.settlement_items si
    where si.settlement_id = p_settlement_id and si.user_id = (select auth.uid())
  )
$$;

-- 정책 평가에 필요한 authenticated에만 실행 권한을 준다
revoke execute on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;

-- 조회 권한: 초대 코드 컬럼은 어떤 역할에도 주지 않는다 (주최자 전용 함수로만 반환)
-- 컬럼 단위 권한이라 클라이언트는 select('*')를 쓸 수 없고 컬럼을 직접 적어야 한다
grant select (id, owner_id, name, description, image_url, created_at)
  on public.groups to authenticated;
grant select on public.group_members to authenticated;
grant select (id, group_id, host_id, title, starts_at, location, description,
  capacity, status, image_url, created_at)
  on public.events to authenticated;
grant select on public.event_responses, public.notices, public.carpools,
  public.carpool_riders, public.settlements, public.settlement_accounts,
  public.settlement_items to authenticated;

-- 직접 쓰기: 허용 컬럼만 명시한다. 정원·좌석·정산 변경은 이후 RPC가 담당한다
grant update (name, description, image_url) on public.groups to authenticated;
grant update (title, starts_at, location, description, image_url)
  on public.events to authenticated;
grant insert (event_id, author_id, content) on public.notices to authenticated;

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
  using (
    private.is_settlement_host(settlement_id)
    or private.is_settlement_target(settlement_id)
  );
create policy settlement_items_select on public.settlement_items
  for select to authenticated
  using (private.is_settlement_host(settlement_id) or user_id = (select auth.uid()));
