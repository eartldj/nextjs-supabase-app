-- Task 019: 공지 공백 차단 제약과 조회 함수
-- 선행: create_core_tables, create_access_control, apply_active_user_condition
--
-- 작성은 기존 컬럼 grant(event_id, author_id, content)와 notices_insert 정책(주최자만)을 그대로 쓴다.
-- 작성자 표시 이름은 profiles RLS 때문에 함수로만 읽을 수 있다.

alter table public.notices
  add constraint notices_content_not_blank check (content ~ '[^[:space:]]');

create function public.list_event_notices(p_event_id uuid)
returns table (
  id uuid,
  event_id uuid,
  author_id uuid,
  content text,
  created_at timestamptz,
  author_name text
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not private.is_event_participant(p_event_id) then
    raise exception 'event_not_found';
  end if;

  return query
  select n.id, n.event_id, n.author_id, n.content, n.created_at,
    coalesce(p.full_name, '')
  from public.notices n
  join public.profiles p on p.id = n.author_id
  where n.event_id = p_event_id
  order by n.created_at desc, n.id;
end;
$$;

revoke execute on function public.list_event_notices(uuid) from public, anon;
grant execute on function public.list_event_notices(uuid) to authenticated;
