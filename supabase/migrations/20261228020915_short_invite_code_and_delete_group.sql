-- 모임 초대 코드를 8자리로 줄이고 모임 삭제 함수를 추가한다 (Task 015 후속)
-- 선행: create_group_functions
--
-- 이 마이그레이션 뒤에는 이전에 공유한 모임 초대 링크가 모두 무효가 된다.
-- 이벤트 초대 코드는 Task 016·017에서 다루므로 바꾸지 않는다.

-- 8자리 초대 코드: 헷갈리는 0/O, 1/I를 뺀 32자 (2^5라서 바이트를 잘라 써도 치우치지 않는다).
-- uuid v4의 6·8번째 바이트는 일부 비트가 고정이라 쓰지 않는다
create function private.generate_invite_code()
returns text
language plpgsql volatile set search_path = ''
as $$
declare
  v_alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  v_bytes bytea := uuid_send(gen_random_uuid());
  v_code text := '';
  v_index int;
begin
  foreach v_index in array array[0, 1, 2, 3, 4, 5, 10, 11] loop
    v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, v_index) & 31) + 1, 1);
  end loop;
  return v_code;
end;
$$;

-- 컬럼 기본값은 행을 넣는 역할의 권한으로 실행되므로 서버 역할에만 열어 둔다
revoke execute on function private.generate_invite_code() from public, anon, authenticated;
grant usage on schema private to service_role;
grant execute on function private.generate_invite_code() to service_role;

alter table public.groups
  alter column invite_code set default private.generate_invite_code();

update public.groups set invite_code = private.generate_invite_code();

create or replace function public.regenerate_group_invite_code(p_group_id uuid)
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
  set invite_code = private.generate_invite_code()
  where id = p_group_id
  returning invite_code into v_code;
  return v_code;
end;
$$;

-- 모임 삭제: 주최자만. 이벤트가 있는 모임은 기록 보호를 위해 삭제하지 않는다.
-- 행을 잠그면 삭제 중에 이벤트가 새로 연결되지 못한다
create function public.delete_group(p_group_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not private.is_group_owner(p_group_id) then
    raise exception 'forbidden';
  end if;

  perform 1 from public.groups g where g.id = p_group_id for update;
  if exists (select 1 from public.events e where e.group_id = p_group_id) then
    raise exception 'group_has_events';
  end if;

  delete from public.groups where id = p_group_id;
end;
$$;

revoke execute on function public.delete_group(uuid) from public, anon;
grant execute on function public.delete_group(uuid) to authenticated;
