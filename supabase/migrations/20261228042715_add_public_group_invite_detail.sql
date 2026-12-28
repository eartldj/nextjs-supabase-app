-- 모임 초대 상세: 초대 코드를 가진 누구나(비로그인 포함) 모임 이름·소개·이미지·인원수·주최자 이름을 본다.
-- 코드가 틀리면 0행. 이메일, 사용자 id, 초대 코드는 반환하지 않는다.
create function public.get_group_invite_detail(p_code text)
returns table (
  name text,
  description text,
  image_url text,
  member_count integer,
  owner_name text,
  owner_avatar_url text
)
language sql stable security definer set search_path = ''
as $$
  select
    g.name,
    g.description,
    g.image_url,
    (
      select count(*)::integer from public.group_members gm
      where gm.group_id = g.id
    ),
    coalesce(p.full_name, ''),
    p.avatar_url
  from public.groups g
  join public.profiles p on p.id = g.owner_id
  where g.invite_code = p_code
$$;

revoke execute on function public.get_group_invite_detail(text) from public;
grant execute on function public.get_group_invite_detail(text) to anon, authenticated;
