-- Task 012A-4 보완: 정지 계정이 본인 정산 대상 행을 읽지 못하게 한다 (설계: docs/DATABASE.md 10.7절)
-- 권한 테스트에서 발견했다. settlement_items_select의 "user_id = 본인" 조건은 판별 함수를 거치지 않아
-- 활성 계정 검사가 빠져 있었다. 주최자 쪽 조건(is_settlement_host)은 이미 활성 계정 조건을 포함한다.

drop policy settlement_items_select on public.settlement_items;
create policy settlement_items_select on public.settlement_items
  for select to authenticated
  using (
    private.is_settlement_host(settlement_id)
    or (user_id = (select auth.uid()) and private.is_active_user())
  );
