-- Task 012A-2: 정지 계정 차단 (설계: docs/DATABASE.md 7.2·7.3, 10.7절)
-- 선행: add_admin_structure (private.is_active_user와 profiles.status가 필요하다)
--
-- 판별 함수 6종에 활성 계정 조건을 더해 정지 계정이 모임·이벤트·정산을 읽지 못하게 한다.
-- 정책은 이 함수들을 쓰므로 groups_update, events_update, notices_insert 같은
-- 직접 쓰기도 함께 막힌다. create or replace는 기존 실행 권한을 유지한다.

create or replace function private.is_group_member(p_group_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.group_members gm
    where gm.group_id = p_group_id and gm.user_id = (select auth.uid())
  ) and private.is_active_user()
$$;

create or replace function private.is_group_owner(p_group_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.groups g
    where g.id = p_group_id and g.owner_id = (select auth.uid())
  ) and private.is_active_user()
$$;

create or replace function private.is_event_host(p_event_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.events e
    where e.id = p_event_id and e.host_id = (select auth.uid())
  ) and private.is_active_user()
$$;

-- 주최자, 응답 기록이 있는 사용자, 모임 이벤트의 모임 멤버
create or replace function private.is_event_participant(p_event_id uuid)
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

create or replace function private.is_settlement_host(p_settlement_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.settlements s
    where s.id = p_settlement_id and private.is_event_host(s.event_id)
  ) and private.is_active_user()
$$;

create or replace function private.is_settlement_target(p_settlement_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.settlement_items si
    where si.settlement_id = p_settlement_id and si.user_id = (select auth.uid())
  ) and private.is_active_user()
$$;

-- 본인 프로필 수정 정책에 활성 계정 조건을 더한다.
-- profiles_select_own은 그대로 둬서 정지 계정이 정지 안내를 위해 본인 행을 읽을 수 있게 한다.
-- 수정 가능 컬럼은 기존 grant(username, full_name, avatar_url)가 그대로 제한한다.
drop policy profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id and private.is_active_user())
  with check ((select auth.uid()) = id and private.is_active_user());
