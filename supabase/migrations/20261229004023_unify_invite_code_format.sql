-- 이벤트 초대 코드를 모임과 같은 형식으로 통일한다 (Task 017 후속)
-- 선행: short_invite_code_and_delete_group, add_event_invite_functions
--
-- 기본 8자리이고, 만든 8자리가 모임이나 이벤트에서 이미 쓰이면 10자리를 쓴다.
-- 이 마이그레이션 뒤에는 이전에 공유한 이벤트 초대 링크가 모두 무효가 된다.

-- 헷갈리는 0/O, 1/I를 뺀 32자. uuid v4의 6·8번째 바이트는 일부 비트가 고정이라 쓰지 않는다
create function private.random_invite_code(p_length integer)
returns text
language plpgsql volatile set search_path = ''
as $$
declare
  v_alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  v_positions constant int[] := array[0, 1, 2, 3, 4, 5, 10, 11, 12, 13];
  v_bytes bytea := uuid_send(gen_random_uuid());
  v_code text := '';
  v_index int;
begin
  foreach v_index in array v_positions[1:p_length] loop
    v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, v_index) & 31) + 1, 1);
  end loop;
  return v_code;
end;
$$;

-- 미리보기가 코드 하나로 종류를 정하므로 두 테이블을 합쳐 중복을 검사한다
create or replace function private.generate_invite_code()
returns text
language plpgsql volatile set search_path = ''
as $$
declare
  v_code text := private.random_invite_code(8);
begin
  while exists (select 1 from public.groups g where g.invite_code = v_code)
    or exists (select 1 from public.events e where e.invite_code = v_code) loop
    v_code := private.random_invite_code(10);
  end loop;
  return v_code;
end;
$$;

revoke execute on function private.random_invite_code(integer) from public, anon, authenticated;
grant execute on function private.random_invite_code(integer) to service_role;

alter table public.events
  alter column invite_code set default private.generate_invite_code();

create or replace function public.regenerate_event_invite_code(p_event_id uuid)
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
  set invite_code = private.generate_invite_code()
  where id = p_event_id
  returning invite_code into v_code;
  return v_code;
end;
$$;

update public.events set invite_code = private.generate_invite_code();
