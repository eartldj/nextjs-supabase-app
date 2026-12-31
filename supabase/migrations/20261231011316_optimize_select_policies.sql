-- Task 030-2: 조회 정책을 집합 방식으로 바꿔 행마다 실행되던 판별 함수를 없앤다
--
-- 기존 정책은 행마다 security definer 함수를 호출해 1,000건 규모에서 200ms를 넘었다.
-- 아래 함수는 "내가 볼 수 있는 ID 목록"을 조회당 한 번만 구한다. 보이는 범위는 바꾸지 않는다.
--
-- 주의: 조회 조건이 두 곳에 있게 된다. is_group_member, is_event_participant,
-- is_settlement_host, is_settlement_target의 조건을 바꾸면 아래 함수도 함께 바꾼다.
-- 쓰기 정책과 DB 함수는 기존 판별 함수를 계속 쓴다. 보류 중인 카풀 정책은 바꾸지 않는다.

create function private.my_group_ids()
returns setof uuid
language sql stable security definer set search_path = ''
as $$
  select gm.group_id from public.group_members gm
  where gm.user_id = (select auth.uid()) and (select private.is_active_user())
$$;

-- 주최자, 응답 기록이 있는 사용자, 모임 이벤트의 모임 멤버
create function private.my_event_ids()
returns setof uuid
language sql stable security definer set search_path = ''
as $$
  select x.id from (
    select e.id from public.events e where e.host_id = (select auth.uid())
    union
    select r.event_id from public.event_responses r
    where r.user_id = (select auth.uid())
    union
    select e.id from public.events e
    join public.group_members gm on gm.group_id = e.group_id
    where gm.user_id = (select auth.uid())
  ) x
  where (select private.is_active_user())
$$;

create function private.my_hosted_settlement_ids()
returns setof uuid
language sql stable security definer set search_path = ''
as $$
  select s.id from public.settlements s
  join public.events e on e.id = s.event_id
  where e.host_id = (select auth.uid()) and (select private.is_active_user())
$$;

create function private.my_target_settlement_ids()
returns setof uuid
language sql stable security definer set search_path = ''
as $$
  select si.settlement_id from public.settlement_items si
  where si.user_id = (select auth.uid()) and (select private.is_active_user())
$$;

revoke execute on function
  private.my_group_ids(),
  private.my_event_ids(),
  private.my_hosted_settlement_ids(),
  private.my_target_settlement_ids()
from public, anon;

grant execute on function
  private.my_group_ids(),
  private.my_event_ids(),
  private.my_hosted_settlement_ids(),
  private.my_target_settlement_ids()
to authenticated;

alter policy groups_select on public.groups
  using (id in (select private.my_group_ids()));

alter policy group_members_select on public.group_members
  using (group_id in (select private.my_group_ids()));

alter policy events_select on public.events
  using (id in (select private.my_event_ids()));

alter policy event_responses_select on public.event_responses
  using (event_id in (select private.my_event_ids()));

alter policy notices_select on public.notices
  using (event_id in (select private.my_event_ids()));

alter policy settlements_select on public.settlements
  using (
    id in (select private.my_hosted_settlement_ids())
    or id in (select private.my_target_settlement_ids())
  );

alter policy settlement_accounts_select on public.settlement_accounts
  using (
    settlement_id in (select private.my_hosted_settlement_ids())
    or settlement_id in (select private.my_target_settlement_ids())
  );

alter policy settlement_items_select on public.settlement_items
  using (
    settlement_id in (select private.my_hosted_settlement_ids())
    or (
      user_id = (select auth.uid())
      and (select private.is_active_user())
    )
  );
