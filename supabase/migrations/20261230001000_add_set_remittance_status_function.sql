-- Task 023: 송금 상태 전환 함수 (설계: docs/DATABASE.md 6절)
-- 선행: create_core_tables, apply_active_user_condition
--
-- 취소된 이벤트도 정산은 계속하므로 events.status는 검사하지 않는다.
-- p_amount는 화면에서 본 금액이다. 금액이 수정된 뒤 낡은 화면에서 송금 표시를 하는 것을 막는다.
create function public.set_remittance_status(
  p_settlement_id uuid,
  p_user_id uuid,
  p_status text,
  p_amount integer
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_is_host boolean;
  v_item public.settlement_items%rowtype;
begin
  if v_uid is null or not private.is_active_user() then
    raise exception 'forbidden';
  end if;
  if coalesce(p_status, '') not in ('unpaid', 'sent', 'confirmed') then
    raise exception 'invalid_status';
  end if;

  -- 없는 항목과 볼 수 없는 항목을 같은 오류로 처리해 존재 여부를 숨긴다
  v_is_host := private.is_settlement_host(p_settlement_id);
  if not v_is_host and p_user_id is distinct from v_uid then
    raise exception 'item_not_found';
  end if;

  select * into v_item from public.settlement_items si
  where si.settlement_id = p_settlement_id and si.user_id = p_user_id
  for update;
  if not found then
    raise exception 'item_not_found';
  end if;
  if v_item.amount is distinct from p_amount then
    raise exception 'amount_changed';
  end if;

  if not (
    (v_item.user_id = v_uid and v_item.status = 'unpaid' and p_status = 'sent')
    or (v_is_host and v_item.status = 'sent' and p_status = 'confirmed')
    or (v_is_host and v_item.status in ('sent', 'confirmed')
      and p_status = 'unpaid')
  ) then
    raise exception 'invalid_transition';
  end if;

  update public.settlement_items set status = p_status
  where settlement_id = p_settlement_id and user_id = p_user_id;
end;
$$;

revoke execute on function
  public.set_remittance_status(uuid, uuid, text, integer)
  from public, anon;
grant execute on function
  public.set_remittance_status(uuid, uuid, text, integer)
  to authenticated;
