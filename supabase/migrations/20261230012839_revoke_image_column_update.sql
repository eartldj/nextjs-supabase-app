-- 업로드 기능이 없어 앱에서 쓰지 않는 이미지 컬럼의 직접 수정 권한 회수 (Task 025)
-- 컬럼 권한으로 외부 임의 주소 저장을 막는다. 업로드 기능을 만들 때 저장 경로를 다시 설계한다.
revoke update (image_url) on public.groups from authenticated;
revoke update (image_url) on public.events from authenticated;
revoke update (avatar_url) on public.profiles from authenticated;
