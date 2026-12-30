-- Task 027B 후속: 관리자 이벤트 취소 복구 (설계: docs/DATABASE.md 10.6절)
-- 선행: create_admin_functions (admin_cancel_event와 같은 구조)

-- 취소된 이벤트를 예정 상태로 되돌린다. 시작한 이벤트는 취소와 마찬가지로 바꾸지 않는다
create function public.admin_restore_event(p_event_id uuid)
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
  if v_event.status <> 'cancelled' then
    raise exception 'not_cancelled';
  end if;
  if v_event.starts_at <= now() then
    raise exception 'not_restorable';
  end if;

  update public.events set status = 'scheduled' where id = p_event_id;
end;
$$;

-- public 스키마 함수는 기본으로 anon에도 열리므로 직접 회수한다
revoke execute on function public.admin_restore_event(uuid) from public, anon;
grant execute on function public.admin_restore_event(uuid) to authenticated;
