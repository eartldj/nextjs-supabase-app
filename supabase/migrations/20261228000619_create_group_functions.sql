-- Task 015-2: 모임 생성·가입·초대 코드·멤버 이름 함수 (설계: docs/DATABASE.md 6.4, 7절)
-- 선행: create_core_tables, create_access_control, add_admin_structure, apply_active_user_condition
--
-- 공통 규칙
--   - 모두 security definer, search_path 고정. 호출자는 auth.uid()로만 확인한다.
--   - 로그인하지 않았거나 정지된 계정은 forbidden으로 거부한다.
--   - 초대 코드가 없거나 틀린 경우는 invalid_code 하나로 통일해 코드 존재 여부를 숨긴다.
--   - 이메일은 어떤 함수에서도 반환하지 않는다.

-- 모임 만들기: 모임과 주최자 멤버 등록을 한 트랜잭션(함수 한 번 호출)으로 처리한다.
-- 초대 코드는 groups.invite_code 컬럼 기본값(난수)을 쓴다
create function public.create_group(p_name text, p_description text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_name text := btrim(coalesce(p_name, ''));
  v_description text := nullif(btrim(coalesce(p_description, '')), '');
  v_group_id uuid;
begin
  if v_uid is null or not private.is_active_user() then
    raise exception 'forbidden';
  end if;
  if char_length(v_name) not between 1 and 50
    or char_length(coalesce(v_description, '')) > 500 then
    raise exception 'invalid_input';
  end if;

  insert into public.groups (owner_id, name, description)
  values (v_uid, v_name, v_description)
  returning id into v_group_id;

  insert into public.group_members (group_id, user_id) values (v_group_id, v_uid);
  return v_group_id;
end;
$$;

-- 초대 코드로 가입: 이미 멤버여도 오류 없이 같은 모임 id를 돌려줘 상세로 이동시킨다
create function public.join_group_by_code(p_code text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_group_id uuid;
begin
  if v_uid is null or not private.is_active_user() then
    raise exception 'forbidden';
  end if;

  select g.id into v_group_id from public.groups g where g.invite_code = p_code;
  if v_group_id is null then
    raise exception 'invalid_code';
  end if;

  insert into public.group_members (group_id, user_id) values (v_group_id, v_uid)
  on conflict (group_id, user_id) do nothing;
  return v_group_id;
end;
$$;

-- 초대 코드 조회: 주최자만. 일반 select 권한에서는 이 컬럼을 제외했다
create function public.get_group_invite_code(p_group_id uuid)
returns text
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_code text;
begin
  if (select auth.uid()) is null or not private.is_group_owner(p_group_id) then
    raise exception 'forbidden';
  end if;

  select g.invite_code into v_code from public.groups g where g.id = p_group_id;
  return v_code;
end;
$$;

-- 초대 코드 재발급: 단일 update라 동시에 호출해도 마지막 값만 유효하다.
-- 이전 코드는 즉시 무효이고 기존 멤버는 그대로 유지된다
create function public.regenerate_group_invite_code(p_group_id uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_code text;
begin
  if (select auth.uid()) is null or not private.is_group_owner(p_group_id) then
    raise exception 'forbidden';
  end if;

  update public.groups
  set invite_code = replace(gen_random_uuid()::text, '-', '')
  where id = p_group_id
  returning invite_code into v_code;
  return v_code;
end;
$$;

-- 멤버 목록: 같은 모임 멤버에게만, 표시 이름과 주최자 여부만 반환한다 (이메일 없음)
create function public.list_group_members(p_group_id uuid)
returns table (user_id uuid, display_name text, is_owner boolean)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not private.is_group_member(p_group_id) then
    raise exception 'forbidden';
  end if;

  return query
  select gm.user_id, coalesce(p.full_name, ''), g.owner_id = gm.user_id
  from public.group_members gm
  join public.groups g on g.id = gm.group_id
  join public.profiles p on p.id = gm.user_id
  where gm.group_id = p_group_id
  order by gm.joined_at, gm.user_id;
end;
$$;

-- 로그인한 사용자(authenticated)에게만 실행 권한을 준다
revoke execute on function public.create_group(text, text) from public, anon;
revoke execute on function public.join_group_by_code(text) from public, anon;
revoke execute on function public.get_group_invite_code(uuid) from public, anon;
revoke execute on function public.regenerate_group_invite_code(uuid) from public, anon;
revoke execute on function public.list_group_members(uuid) from public, anon;

grant execute on function public.create_group(text, text) to authenticated;
grant execute on function public.join_group_by_code(text) to authenticated;
grant execute on function public.get_group_invite_code(uuid) to authenticated;
grant execute on function public.regenerate_group_invite_code(uuid) to authenticated;
grant execute on function public.list_group_members(uuid) to authenticated;
