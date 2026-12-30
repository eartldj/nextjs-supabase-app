-- Task 015-6: 모임 초대 코드 유효 여부 확인 (설계: docs/DATABASE.md 7.4 get_invite_preview의 모임 분기)
-- 초대 화면이 가입 버튼을 보여 줄지 정하는 데만 쓴다. 모임 이름 등 어떤 정보도 반환하지 않고 true/false만 돌려준다.
-- 비로그인도 초대 화면을 볼 수 있어야 하므로 anon에도 실행 권한을 준다.
-- 코드가 추측할 수 없는 난수(uuid 기반 32자)라 열거 공격은 현실적으로 어렵다.
-- 이벤트 초대 미리보기와 호출 제한 방식은 Task 017에서 결정하고 이 함수를 대체할 수 있다.
create function public.is_group_invite_code(p_code text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.groups g where g.invite_code = p_code
  )
$$;

revoke execute on function public.is_group_invite_code(text) from public;
grant execute on function public.is_group_invite_code(text) to anon, authenticated;
