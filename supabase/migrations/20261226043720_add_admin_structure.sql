-- Task 012A-1: 관리자 구조 (설계: docs/DATABASE.md 7.1·7.2, 10절)
-- 계정 상태 컬럼, 관리자 목록 테이블, 활성 계정·관리자 판별 함수를 추가한다.
-- 기존 판별 함수에 활성 계정 조건을 더하는 일은 다음 마이그레이션(apply_active_user_condition)이 맡는다.

-- 계정 상태: 정지 여부를 profiles 한 곳에서만 관리한다 (Auth 차단은 쓰지 않음)
alter table public.profiles
  add column status text not null default 'active'
    check (status in ('active', 'suspended')),
  add column suspended_at timestamptz,
  add constraint profiles_suspended_at_check
    check ((status = 'suspended') = (suspended_at is not null));

-- 관리자 목록: 정책을 만들지 않아 클라이언트는 읽기·쓰기 모두 불가.
-- 지정과 해제는 운영자가 DB에서만 한다 (10.3절)
create table public.admins (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  granted_at timestamptz not null default now()
);

alter table public.admins enable row level security;
-- Supabase 기본 권한이 새 테이블에 anon, authenticated를 부여하므로 명시적으로 회수한다
revoke all on public.admins from anon, authenticated;
grant all on public.admins to service_role;

-- 정지되지 않은 계정인지 확인
create function private.is_active_user()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.status = 'active'
  )
$$;

-- 관리자인지 확인. 토큰의 값이 아니라 매번 admins를 조회한다 (10.8절)
create function private.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    join public.profiles p on p.id = a.user_id
    where a.user_id = (select auth.uid()) and p.status = 'active'
  )
$$;

-- 함수는 만들면 기본으로 모두에게 실행 권한이 붙으므로 직접 회수한다
revoke execute on function private.is_active_user() from public, anon;
revoke execute on function private.is_admin() from public, anon;
-- is_active_user는 RLS 정책 평가에 필요하다. is_admin은 security definer 함수 안에서만 쓰므로 부여하지 않는다
grant execute on function private.is_active_user() to authenticated;
revoke execute on function private.is_admin() from authenticated;
