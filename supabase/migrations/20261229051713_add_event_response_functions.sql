-- Task 018: 참석 응답 저장과 참석 명단 함수 (설계: docs/DATABASE.md 7.4절)
-- 선행: create_event_functions, apply_active_user_condition
--
-- 좌석·차량 해제는 카풀 기능(Task 020·021) 보류로 넣지 않는다. 021에서 이 함수를 확장한다.

-- 응답 저장: 이벤트 행을 잠가 동시 신청과 정원 변경(update_event)을 직렬화한다
create function public.set_event_response(p_event_id uuid, p_status text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_event public.events%rowtype;
begin
  if v_uid is null or not private.is_active_user() then
    raise exception 'forbidden';
  end if;
  if p_status is null or p_status not in ('attending', 'maybe', 'declined') then
    raise exception 'invalid_status';
  end if;

  -- 없는 이벤트와 볼 수 없는 이벤트를 같은 오류로 처리해 존재 여부를 숨긴다
  select * into v_event from public.events e where e.id = p_event_id for update;
  if not found or not private.is_event_participant(p_event_id) then
    raise exception 'event_not_found';
  end if;
  if v_event.status = 'cancelled' then
    raise exception 'event_cancelled';
  end if;

  if p_status = 'attending' and v_event.capacity is not null and (
    select count(*) from public.event_responses r
    where r.event_id = p_event_id and r.status = 'attending' and r.user_id <> v_uid
  ) >= v_event.capacity then
    raise exception 'event_full';
  end if;

  insert into public.event_responses (event_id, user_id, status)
  values (p_event_id, v_uid, p_status)
  on conflict (event_id, user_id)
  do update set status = excluded.status, responded_at = now();
end;
$$;

-- 참석 명단: 표시 이름과 응답만 반환한다 (이메일 없음).
-- 응답 행이 없는 모임 멤버는 주최자와 모임 멤버에게만 unanswered로 보여 준다.
-- 링크로 참여한 외부인에게 모임 명단이 노출되지 않게 하기 위해서다.
create function public.list_event_attendance(p_event_id uuid)
returns table (user_id uuid, display_name text, status text)
language plpgsql stable security definer set search_path = ''
as $$
#variable_conflict use_column
declare
  v_group_id uuid;
begin
  if (select auth.uid()) is null or not private.is_event_participant(p_event_id) then
    raise exception 'event_not_found';
  end if;

  select e.group_id into v_group_id from public.events e
  where e.id = p_event_id
    and (private.is_event_host(e.id) or private.is_group_member(e.group_id));

  return query
  select a.user_id, coalesce(p.full_name, ''), a.status
  from (
    select r.user_id, r.status from public.event_responses r
    where r.event_id = p_event_id
    union all
    select gm.user_id, 'unanswered' from public.group_members gm
    where gm.group_id = v_group_id and not exists (
      select 1 from public.event_responses r
      where r.event_id = p_event_id and r.user_id = gm.user_id
    )
  ) a
  join public.profiles p on p.id = a.user_id
  order by 2, 1;
end;
$$;

revoke execute on function public.set_event_response(uuid, text) from public, anon;
revoke execute on function public.list_event_attendance(uuid) from public, anon;

grant execute on function public.set_event_response(uuid, text) to authenticated;
grant execute on function public.list_event_attendance(uuid) to authenticated;
