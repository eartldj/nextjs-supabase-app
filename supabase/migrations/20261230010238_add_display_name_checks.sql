-- Task 026: 표시 이름의 빈 값 저장을 DB에서도 거부한다
-- 선행: recreate_profiles_table (50자 제한 check는 이미 있다)
--
-- 가입 트리거는 이름이 없으면 null을 저장하므로 insert의 null은 허용하고,
-- 이미 있는 이름을 update로 비우는 것만 트리거로 막는다.

update public.profiles
set full_name = null
where full_name !~ '[^[:space:]]';

alter table public.profiles
  add constraint profiles_full_name_not_blank
  check (full_name is null or full_name ~ '[^[:space:]]');

create function private.reject_display_name_removal()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'display_name_required' using errcode = 'check_violation';
end;
$$;

revoke execute on function private.reject_display_name_removal()
  from public, anon, authenticated;

create trigger profiles_keep_display_name
  before update of full_name on public.profiles
  for each row
  when (old.full_name is not null and new.full_name is null)
  execute function private.reject_display_name_removal();
