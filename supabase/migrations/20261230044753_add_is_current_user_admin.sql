-- Task 027A: 앱이 관리자 메뉴를 그릴지 판단하는 함수.
-- admins는 클라이언트가 읽을 수 없고 private.is_admin()은 API에 노출되지 않으므로,
-- 호출자 본인의 관리자 여부만 돌려주는 함수를 둔다. 실제 차단은 각 관리자 함수가 따로 한다.
create function public.is_current_user_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select private.is_admin()
$$;

revoke execute on function public.is_current_user_admin() from public, anon;
grant execute on function public.is_current_user_admin() to authenticated;
