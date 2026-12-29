-- Task 017: 이벤트 초대 미리보기·참여·코드 조회·재발급 (설계: docs/DATABASE.md 6.4, 7.4절)
-- 선행: create_event_functions
--
-- 호출 제한은 두지 않는다. 이벤트 코드는 uuid v4 기반 32자리 난수에 의존한다.

-- 초대 미리보기: 비로그인 허용. 이벤트는 제목·일시만, 모임은 종류만 알려 준다.
-- 이벤트 id, 장소, 설명, 주최자, 정원은 반환하지 않는다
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

-- 이벤트 참여: 미응답으로 등록하고 이벤트 id를 돌려준다. 모임에는 가입시키지 않는다.
-- 주최자와 모임 멤버는 이미 참여자라서 행을 만들지 않는다.
-- 취소·지난 이벤트도 상태를 확인할 수 있도록 참여를 허용한다
create function public.join_event_by_code(p_code text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_event public.events%rowtype;
begin
  if v_uid is null or not private.is_active_user() then
    raise exception 'forbidden';
  end if;

  select * into v_event from public.events e where e.invite_code = p_code;
  if not found then
    raise exception 'invalid_code';
  end if;

  if v_event.host_id <> v_uid
    and (v_event.group_id is null or not private.is_group_member(v_event.group_id)) then
    insert into public.event_responses (event_id, user_id, status)
    values (v_event.id, v_uid, 'unanswered')
    on conflict (event_id, user_id) do nothing;
  end if;
  return v_event.id;
end;
$$;

create function public.get_event_invite_code(p_event_id uuid)
returns text
language plpgsql stable security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not private.is_event_host(p_event_id) then
    raise exception 'forbidden';
  end if;
  return (select e.invite_code from public.events e where e.id = p_event_id);
end;
$$;

-- 재발급: 단일 update라 이전 코드는 즉시 무효가 되고 참여자의 응답 행은 그대로다
create function public.regenerate_event_invite_code(p_event_id uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_code text;
begin
  if (select auth.uid()) is null or not private.is_event_host(p_event_id) then
    raise exception 'forbidden';
  end if;

  update public.events
  set invite_code = replace(gen_random_uuid()::text, '-', '')
  where id = p_event_id
  returning invite_code into v_code;
  return v_code;
end;
$$;

revoke execute on function public.get_invite_preview(text) from public;
revoke execute on function public.join_event_by_code(text) from public, anon;
revoke execute on function public.get_event_invite_code(uuid) from public, anon;
revoke execute on function public.regenerate_event_invite_code(uuid) from public, anon;

grant execute on function public.get_invite_preview(text) to anon, authenticated;
grant execute on function public.join_event_by_code(text) to authenticated;
grant execute on function public.get_event_invite_code(uuid) to authenticated;
grant execute on function public.regenerate_event_invite_code(uuid) to authenticated;
