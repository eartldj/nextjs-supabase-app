-- Task 016: 이벤트 생성·수정·취소 함수 (설계: docs/DATABASE.md 4.5, 5.2절)
-- 선행: create_core_tables, create_access_control, apply_active_user_condition
--
-- 공통 규칙
--   - 모두 security definer, search_path 고정. 호출자는 auth.uid()로만 확인한다.
--   - 로그인하지 않았거나 정지됐거나 권한이 없으면 forbidden으로 거부한다.
--   - 정원은 참석 인원을 세어야 하므로 함수로만 바꾼다. 직접 update 권한은 회수한다.

-- 입력 정리와 검사는 생성과 수정이 같으므로 한 곳에 둔다 (테이블 check와 같은 한도)
create function private.check_event_input(
  p_title text,
  p_starts_at timestamptz,
  p_location text,
  p_description text,
  p_capacity integer
)
returns void
language plpgsql immutable set search_path = ''
as $$
begin
  if char_length(btrim(coalesce(p_title, ''))) not between 1 and 50
    or p_starts_at is null
    or char_length(btrim(coalesce(p_location, ''))) > 100
    or char_length(btrim(coalesce(p_description, ''))) > 500
    or (p_capacity is not null and p_capacity not between 1 and 20) then
    raise exception 'invalid_input';
  end if;
end;
$$;

-- security definer 함수 안에서만 부르므로 어떤 역할에도 열지 않는다
revoke execute on function private.check_event_input(text, timestamptz, text, text, integer)
  from public, anon, authenticated;

-- 이벤트 만들기: p_group_id가 있으면 모임 주최자만. 응답 행은 만들지 않는다.
-- 초대 코드는 events.invite_code 컬럼 기본값(난수)을 쓴다
create function public.create_event(
  p_group_id uuid,
  p_title text,
  p_starts_at timestamptz,
  p_location text,
  p_description text,
  p_capacity integer
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_event_id uuid;
begin
  if v_uid is null or not private.is_active_user() then
    raise exception 'forbidden';
  end if;
  if p_group_id is not null and not private.is_group_owner(p_group_id) then
    raise exception 'forbidden';
  end if;
  perform private.check_event_input(p_title, p_starts_at, p_location, p_description, p_capacity);
  if p_starts_at <= now() then
    raise exception 'starts_in_past';
  end if;

  insert into public.events (group_id, host_id, title, starts_at, location, description, capacity)
  values (
    p_group_id, v_uid, btrim(p_title), p_starts_at,
    nullif(btrim(coalesce(p_location, '')), ''),
    nullif(btrim(coalesce(p_description, '')), ''),
    p_capacity
  )
  returning id into v_event_id;
  return v_event_id;
end;
$$;

-- 이벤트 수정: 주최자만. 이벤트 행을 잠가 정원 변경과 참석 응답(Task 018)을 직렬화한다
create function public.update_event(
  p_event_id uuid,
  p_title text,
  p_starts_at timestamptz,
  p_location text,
  p_description text,
  p_capacity integer
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_event public.events%rowtype;
begin
  if (select auth.uid()) is null or not private.is_event_host(p_event_id) then
    raise exception 'forbidden';
  end if;
  perform private.check_event_input(p_title, p_starts_at, p_location, p_description, p_capacity);

  select * into v_event from public.events e where e.id = p_event_id for update;
  if v_event.status = 'cancelled' then
    raise exception 'already_cancelled';
  end if;
  -- 이미 지난 이벤트의 다른 항목은 고칠 수 있도록, 일시를 바꿀 때만 과거를 거부한다.
  -- 입력 칸이 분 단위라 분 단위로 비교한다
  if date_trunc('minute', p_starts_at) <> date_trunc('minute', v_event.starts_at)
    and p_starts_at <= now() then
    raise exception 'starts_in_past';
  end if;
  if p_capacity is not null and p_capacity < (
    select count(*) from public.event_responses r
    where r.event_id = p_event_id and r.status = 'attending'
  ) then
    raise exception 'capacity_below_attending';
  end if;

  update public.events
  set title = btrim(p_title),
    starts_at = p_starts_at,
    location = nullif(btrim(coalesce(p_location, '')), ''),
    description = nullif(btrim(coalesce(p_description, '')), ''),
    capacity = p_capacity
  where id = p_event_id;
end;
$$;

-- 이벤트 취소: 삭제하지 않고 상태만 바꾼다. 시작한 이벤트는 취소하지 않는다 (admin_cancel_event와 동일)
create function public.cancel_event(p_event_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_event public.events%rowtype;
begin
  if (select auth.uid()) is null or not private.is_event_host(p_event_id) then
    raise exception 'forbidden';
  end if;

  select * into v_event from public.events e where e.id = p_event_id for update;
  if v_event.status = 'cancelled' then
    raise exception 'already_cancelled';
  end if;
  if v_event.starts_at <= now() then
    raise exception 'not_cancellable';
  end if;

  update public.events set status = 'cancelled' where id = p_event_id;
end;
$$;

-- 함수의 검사를 우회하지 못하도록 직접 수정 권한을 회수한다 (image_url은 업로드 기능 결정 전까지 유지)
revoke update (title, starts_at, location, description) on public.events from authenticated;

revoke execute on function public.create_event(uuid, text, timestamptz, text, text, integer) from public, anon;
revoke execute on function public.update_event(uuid, text, timestamptz, text, text, integer) from public, anon;
revoke execute on function public.cancel_event(uuid) from public, anon;

grant execute on function public.create_event(uuid, text, timestamptz, text, text, integer) to authenticated;
grant execute on function public.update_event(uuid, text, timestamptz, text, text, integer) to authenticated;
grant execute on function public.cancel_event(uuid) to authenticated;
