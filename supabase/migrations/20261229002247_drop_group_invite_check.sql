-- Task 017: get_invite_preview가 대신하므로 비로그인에 열려 있던 확인 함수를 없앤다
drop function public.is_group_invite_code(text);
