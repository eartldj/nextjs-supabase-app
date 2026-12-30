-- Task 022: 일반 정산 저장 함수 (설계: docs/DATABASE.md 5.5·6절)
-- 선행: create_core_tables, apply_active_user_condition
--
-- 검사를 insert보다 먼저 끝낸다. 테이블 check 제약에 걸리면 오류 상세에
-- 계좌번호가 담긴 행이 DB 로그에 남을 수 있기 때문이다.
-- 취소된 이벤트도 정산은 허용하므로 events.status는 검사하지 않는다.

-- 대상 목록([{user_id, amount}])의 형식과 자격을 검사한다
create function private.check_settlement_targets(
  p_event_id uuid,
  p_settlement_id uuid,
  p_total integer,
  p_targets jsonb
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_event public.events%rowtype;
begin
  if p_targets is null or jsonb_typeof(p_targets) <> 'array'
    or jsonb_array_length(p_targets) = 0 then
    raise exception 'no_target';
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_targets) t(item)
    where jsonb_typeof(t.item) <> 'object'
      or coalesce(t.item->>'user_id', '') !~
        '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or jsonb_typeof(t.item->'amount') is distinct from 'number'
      or (t.item->>'amount') !~ '^[1-9][0-9]{0,7}$'
  ) then
    raise exception 'invalid_target';
  end if;

  select * into v_event from public.events e where e.id = p_event_id;

  -- 중복, 주최자, 비참여자를 거부한다. 이미 대상인 사람은 모임을 떠났어도 유지할 수 있다
  if (
    select count(*) <> count(distinct t.user_id)
    from jsonb_to_recordset(p_targets) t(user_id uuid)
  ) or exists (
    select 1 from jsonb_to_recordset(p_targets) t(user_id uuid)
    where t.user_id = v_event.host_id
      or not (
        exists (
          select 1 from public.event_responses r
          where r.event_id = p_event_id and r.user_id = t.user_id
        )
        or exists (
          select 1 from public.group_members gm
          where gm.group_id = v_event.group_id and gm.user_id = t.user_id
        )
        or exists (
          select 1 from public.settlement_items si
          where si.settlement_id = p_settlement_id and si.user_id = t.user_id
        )
      )
  ) then
    raise exception 'invalid_target';
  end if;

  if (
    select sum(t.amount) from jsonb_to_recordset(p_targets) t(amount bigint)
  ) > p_total then
    raise exception 'over_total';
  end if;
end;
$$;

-- 정산·계좌·대상을 한 트랜잭션으로 저장한다. p_settlement_id가 null이면 새로 만든다
create function public.save_settlement(
  p_event_id uuid,
  p_settlement_id uuid,
  p_title text,
  p_total integer,
  p_bank text,
  p_account_number text,
  p_holder text,
  p_targets jsonb
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid := p_settlement_id;
  v_title text := btrim(coalesce(p_title, ''));
  v_bank text := btrim(coalesce(p_bank, ''));
  v_number text := btrim(coalesce(p_account_number, ''));
  v_holder text := btrim(coalesce(p_holder, ''));
begin
  if (select auth.uid()) is null or not private.is_active_user() then
    raise exception 'forbidden';
  end if;

  -- 없는 이벤트와 주최자가 아닌 이벤트를 같은 오류로 처리해 존재 여부를 숨긴다
  perform 1 from public.events e where e.id = p_event_id for update;
  if not found or not private.is_event_host(p_event_id) then
    raise exception 'event_not_found';
  end if;

  if v_id is not null and not exists (
    select 1 from public.settlements s
    where s.id = v_id and s.event_id = p_event_id and s.type = 'general'
  ) then
    raise exception 'settlement_not_found';
  end if;

  if char_length(v_title) not between 1 and 50 then
    raise exception 'invalid_title';
  end if;
  if p_total is null or p_total not between 1 and 10000000 then
    raise exception 'invalid_total';
  end if;
  if char_length(v_bank) not between 1 and 30
    or v_number !~ '^[0-9-]{5,30}$'
    or char_length(v_holder) not between 1 and 50 then
    raise exception 'invalid_account';
  end if;
  perform private.check_settlement_targets(p_event_id, v_id, p_total, p_targets);

  if v_id is null then
    insert into public.settlements (event_id, type, title, total_amount)
    values (p_event_id, 'general', v_title, p_total)
    returning id into v_id;
  else
    update public.settlements set title = v_title, total_amount = p_total
    where id = v_id;
  end if;

  insert into public.settlement_accounts
    (settlement_id, bank_name, account_number, account_holder)
  values (v_id, v_bank, v_number, v_holder)
  on conflict (settlement_id) do update set
    bank_name = excluded.bank_name,
    account_number = excluded.account_number,
    account_holder = excluded.account_holder;

  delete from public.settlement_items si
  where si.settlement_id = v_id and si.user_id not in (
    select t.user_id from jsonb_to_recordset(p_targets) t(user_id uuid)
  );

  -- 금액이 바뀐 대상자만 미송금으로 되돌린다
  insert into public.settlement_items as si (settlement_id, user_id, amount)
  select v_id, t.user_id, t.amount
  from jsonb_to_recordset(p_targets) t(user_id uuid, amount integer)
  on conflict (settlement_id, user_id) do update set
    status = case when si.amount = excluded.amount then si.status
      else 'unpaid' end,
    amount = excluded.amount;

  return v_id;
end;
$$;

revoke execute on function
  private.check_settlement_targets(uuid, uuid, integer, jsonb)
  from public, anon, authenticated;
revoke execute on function
  public.save_settlement(uuid, uuid, text, integer, text, text, text, jsonb)
  from public, anon;
grant execute on function
  public.save_settlement(uuid, uuid, text, integer, text, text, text, jsonb)
  to authenticated;
