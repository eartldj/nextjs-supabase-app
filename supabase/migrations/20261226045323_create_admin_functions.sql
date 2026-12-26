-- Task 012A-3: 관리자 함수 (설계: docs/DATABASE.md 7.5, 10.4~10.6절)
-- 선행: add_admin_structure, apply_active_user_condition
--
-- 공통 규칙
--   - 모두 security definer, search_path 고정, 첫 줄에서 private.is_admin()을 확인한다.
--   - 호출자는 auth.uid()로만 확인하고 인자로 받지 않는다.
--   - 반환하지 않는 값: 이메일 원문, 계좌, 초대 코드, 장소·설명, 공지, 개별 금액·응답.
--   - 계산 규칙은 앱의 더미 구현(lib/data/dummy/admin-views.ts, lib/privacy/mask-email.ts)과 같다.
--   - 월 경계는 UTC 기준이다. 서버와 브라우저 시간대가 달라도 같은 결과를 내기 위함이다.

-- 보조 함수 ------------------------------------------------------------

-- 이메일 마스킹: 앞 두 글자 + *** + 도메인. 맨 앞이 아닌 위치에 @가 없으면 ***만 반환
create function private.mask_email(p_email text)
returns text
language sql immutable set search_path = ''
as $$
  select case
    when p_email ~ '.@' then
      left(regexp_replace(p_email, '@[^@]*$', ''), 2)
      || '***'
      || substring(p_email from '@[^@]*$')
    else '***'
  end
$$;

-- 전월 대비 증감률(%). 전월 값이 0이면 null.
-- 앱의 Math.round처럼 .5를 올림하려고 floor(x + 0.5)를 쓴다
create function private.delta_percent(p_current integer, p_previous integer)
returns integer
language sql immutable set search_path = ''
as $$
  select case
    when p_previous = 0 then null
    else floor((p_current - p_previous)::numeric / p_previous * 100 + 0.5)::integer
  end
$$;

-- 보조 함수는 관리자 함수(소유자 권한) 안에서만 쓰므로 어떤 역할에도 열지 않는다
revoke execute on function private.mask_email(text) from public, anon, authenticated;
revoke execute on function private.delta_percent(integer, integer)
  from public, anon, authenticated;

-- 조회 함수 ------------------------------------------------------------

-- 집계 카드 4종: 값과 전월 대비 증감률 (단일 행)
create function public.admin_get_dashboard()
returns table (
  total_events integer,
  total_events_delta integer,
  total_users integer,
  total_users_delta integer,
  ongoing_events integer,
  new_events_this_month integer,
  new_events_delta integer
)
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_this_month timestamptz :=
    date_trunc('month', now() at time zone 'utc') at time zone 'utc';
  v_last_month timestamptz :=
    (date_trunc('month', now() at time zone 'utc') - interval '1 month') at time zone 'utc';
  v_events integer;
  v_events_before integer;
  v_users integer;
  v_users_before integer;
  v_ongoing integer;
  v_new_events integer;
  v_last_month_events integer;
begin
  if not private.is_admin() then
    raise exception 'forbidden';
  end if;

  select count(*)::integer,
         count(*) filter (where e.created_at < v_this_month)::integer,
         count(*) filter (where e.created_at >= v_this_month)::integer,
         count(*) filter (
           where e.created_at >= v_last_month and e.created_at < v_this_month
         )::integer,
         count(*) filter (where e.status = 'scheduled' and e.starts_at > now())::integer
    into v_events, v_events_before, v_new_events, v_last_month_events, v_ongoing
  from public.events e;

  select count(*)::integer,
         count(*) filter (where p.created_at < v_this_month)::integer
    into v_users, v_users_before
  from public.profiles p;

  return query select
    v_events, private.delta_percent(v_events, v_events_before),
    v_users, private.delta_percent(v_users, v_users_before),
    v_ongoing,
    v_new_events, private.delta_percent(v_new_events, v_last_month_events);
end;
$$;

-- 이벤트 목록: 최신 생성순. 페이지 크기는 상한을 둔다
create function public.admin_list_events(p_limit integer, p_offset integer)
returns table (
  id uuid,
  title text,
  starts_at timestamptz,
  created_at timestamptz,
  image_url text,
  phase text,
  host_name text,
  group_name text,
  attending_count integer,
  capacity integer,
  can_cancel boolean
)
language plpgsql stable security definer set search_path = ''
as $$
declare
  -- 페이지 크기 기본값과 상한. 한 번에 너무 많은 행을 내려보내지 않게 한다
  c_default_limit constant integer := 20;
  c_max_limit constant integer := 100;
  v_limit integer := least(greatest(coalesce(p_limit, c_default_limit), 1), c_max_limit);
  v_offset integer := greatest(coalesce(p_offset, 0), 0);
begin
  if not private.is_admin() then
    raise exception 'forbidden';
  end if;

  return query
  select
    e.id,
    e.title,
    e.starts_at,
    e.created_at,
    e.image_url,
    case
      when e.status = 'cancelled' then 'cancelled'
      when e.starts_at > now() then 'upcoming'
      else 'past'
    end,
    coalesce(nullif(hp.full_name, ''), '알 수 없음'),
    g.name,
    (
      select count(*)::integer from public.event_responses r
      where r.event_id = e.id and r.status = 'attending'
    ),
    e.capacity,
    (e.status = 'scheduled' and e.starts_at > now())
  from public.events e
  join public.profiles hp on hp.id = e.host_id
  left join public.groups g on g.id = e.group_id
  order by e.created_at desc, e.id
  limit v_limit offset v_offset;
end;
$$;

-- 사용자 목록: 가입 최신순. 이메일은 이 함수 안에서 마스킹해 원문이 밖으로 나가지 않는다
create function public.admin_list_users(p_limit integer, p_offset integer)
returns table (
  id uuid,
  display_name text,
  masked_email text,
  avatar_url text,
  status text,
  role text,
  created_at timestamptz,
  group_count integer,
  event_count integer,
  is_self boolean,
  can_suspend boolean
)
language plpgsql stable security definer set search_path = ''
as $$
declare
  c_default_limit constant integer := 20;
  c_max_limit constant integer := 100;
  v_limit integer := least(greatest(coalesce(p_limit, c_default_limit), 1), c_max_limit);
  v_offset integer := greatest(coalesce(p_offset, 0), 0);
begin
  if not private.is_admin() then
    raise exception 'forbidden';
  end if;

  return query
  select
    p.id,
    coalesce(nullif(p.full_name, ''), '알 수 없음'),
    private.mask_email(p.email),
    p.avatar_url,
    p.status,
    case when a.user_id is null then 'user' else 'admin' end,
    p.created_at,
    (
      select count(*)::integer from public.group_members gm
      where gm.user_id = p.id
    ),
    (
      select count(distinct r.event_id)::integer from public.event_responses r
      where r.user_id = p.id
    ),
    (p.id = (select auth.uid())),
    (p.id <> (select auth.uid()) and a.user_id is null)
  from public.profiles p
  left join public.admins a on a.user_id = p.id
  order by p.created_at desc, p.id
  limit v_limit offset v_offset;
end;
$$;

-- 통계: 건수만 반환한다 (월별 추이 6개월, 단계별 수, 모임 수, 미송금 수)
create function public.admin_get_stats()
returns table (
  monthly jsonb,
  upcoming_count integer,
  past_count integer,
  cancelled_count integer,
  group_count integer,
  unpaid_count integer
)
language plpgsql stable security definer set search_path = ''
as $$
declare
  -- 월별 추이로 보여 줄 개월 수 (앱의 STATS_MONTHS와 같다)
  c_months constant integer := 6;
  v_this_month timestamp := date_trunc('month', now() at time zone 'utc');
begin
  if not private.is_admin() then
    raise exception 'forbidden';
  end if;

  return query
  select
    (
      select jsonb_agg(
        jsonb_build_object(
          'label', extract(month from s.month_start)::integer::text || '월',
          'users', (
            select count(*) from public.profiles p
            where p.created_at >= s.month_start at time zone 'utc'
              and p.created_at < (s.month_start + interval '1 month') at time zone 'utc'
          ),
          'events', (
            select count(*) from public.events e
            where e.created_at >= s.month_start at time zone 'utc'
              and e.created_at < (s.month_start + interval '1 month') at time zone 'utc'
          )
        )
        order by s.month_start
      )
      from (
        select v_this_month + make_interval(months => n) as month_start
        from generate_series(-(c_months - 1), 0) as n
      ) s
    ),
    (select count(*)::integer from public.events e
      where e.status = 'scheduled' and e.starts_at > now()),
    (select count(*)::integer from public.events e
      where e.status = 'scheduled' and e.starts_at <= now()),
    (select count(*)::integer from public.events e where e.status = 'cancelled'),
    (select count(*)::integer from public.groups g),
    (select count(*)::integer from public.settlement_items si where si.status = 'unpaid');
end;
$$;

-- 쓰기 함수 ------------------------------------------------------------

-- 관리자 이벤트 취소 (예정 이벤트만). 주최자 취소와 같은 상태로 바뀐다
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
  if p_status is null or p_status not in ('active', 'suspended') then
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

-- 실행 권한: public 스키마 함수는 기본으로 anon에도 열리므로 직접 회수하고 authenticated에만 준다.
-- 일반 사용자가 호출해도 함수 첫 줄의 관리자 검사에서 거부된다
revoke execute on function public.admin_get_dashboard() from public, anon;
revoke execute on function public.admin_list_events(integer, integer) from public, anon;
revoke execute on function public.admin_list_users(integer, integer) from public, anon;
revoke execute on function public.admin_get_stats() from public, anon;
revoke execute on function public.admin_cancel_event(uuid) from public, anon;
revoke execute on function public.admin_set_user_status(uuid, text) from public, anon;

grant execute on function public.admin_get_dashboard() to authenticated;
grant execute on function public.admin_list_events(integer, integer) to authenticated;
grant execute on function public.admin_list_users(integer, integer) to authenticated;
grant execute on function public.admin_get_stats() to authenticated;
grant execute on function public.admin_cancel_event(uuid) to authenticated;
grant execute on function public.admin_set_user_status(uuid, text) to authenticated;
