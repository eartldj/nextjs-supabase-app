-- Task 019 후속: 주최자의 공지 수정·삭제 허용
-- 선행: create_access_control, apply_active_user_condition
--
-- 수정 가능한 컬럼은 content뿐이다. 빈 값·공백·길이는 기존 check 제약이 검사한다.
-- is_event_host에 활성 계정 조건이 있어 정지 계정은 함께 막힌다.

grant update (content) on public.notices to authenticated;
grant delete on public.notices to authenticated;

create policy notices_update on public.notices
  for update to authenticated
  using (private.is_event_host(event_id))
  with check (private.is_event_host(event_id));

create policy notices_delete on public.notices
  for delete to authenticated
  using (private.is_event_host(event_id));
