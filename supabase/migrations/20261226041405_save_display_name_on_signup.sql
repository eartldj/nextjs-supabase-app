-- Task 012: 가입 시 입력한 표시 이름을 profiles.full_name에 저장한다 (설계: docs/DATABASE.md 3.1절)
--
-- 가입 폼(Task 013)은 signUp의 options.data에 { display_name: '...' }을 넣어 보내야 한다.
-- 값은 auth.users.raw_user_meta_data에 저장되고 이 트리거가 읽는다.
--
-- 트리거가 예외를 내면 가입 자체가 막히므로 어떤 입력에서도 실패하지 않게 쓴다.
-- 비었거나 50자를 넘는 값은 profiles의 check 제약을 어기므로 null로 저장하고,
-- 사용자는 설정 화면에서 표시 이름을 입력한다.
-- 기존 가입자의 행은 건드리지 않는다.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text := nullif(btrim(new.raw_user_meta_data ->> 'display_name'), '');
begin
  if v_display_name is not null and char_length(v_display_name) > 50 then
    v_display_name := null;
  end if;

  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), v_display_name)
  on conflict (id) do nothing;
  return new;
end;
$$;

-- create or replace는 기존 권한을 유지하지만, 클라이언트가 직접 호출할 수 없음을 다시 명시한다
revoke execute on function public.handle_new_user() from public, anon, authenticated;
