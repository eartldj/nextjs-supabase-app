-- 초대 화면은 로그인 여부와 상관없이 모임 정보를 보여 주지 않기로 해 상세 조회 함수를 삭제한다.
-- 남겨 두면 로그인 사용자가 초대 코드만으로 모임 정보를 조회할 수 있다.
drop function public.get_group_invite_detail(text);
