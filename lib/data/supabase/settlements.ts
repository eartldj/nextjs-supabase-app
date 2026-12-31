// 정산 목록 조회. 누가 어떤 행을 보는지는 RLS가 판단한다 (주최자는 전체, 대상자는 본인 몫).
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import {
  SETTLEMENT_LOG_MESSAGES,
  SETTLEMENT_SELECT,
  SETTLEMENT_TABLE,
} from '@/lib/constants/settlement-rpc'
import {
  REMITTANCE_STATUS,
  SETTLEMENT_TYPE,
  type RemittanceStatus,
} from '@/lib/constants/status'
import { readAllRows } from '@/lib/data/read-all'
import type { SettlementView } from '@/lib/data/repository'
import { createClient } from '@/lib/supabase/server'
import { fetchAttendance } from './attendance'

async function selectSettlements(eventId: string) {
  const supabase = await createClient()
  return readAllRows((from, to) =>
    supabase
      .from(SETTLEMENT_TABLE.SETTLEMENTS)
      .select(SETTLEMENT_SELECT)
      .eq('event_id', eventId)
      .order('created_at', { ascending: false })
      .order('id')
      .range(from, to),
  )
}

type SettlementRecord = NonNullable<
  Awaited<ReturnType<typeof selectSettlements>>['data']
>[number]

function toStatus(value: string): RemittanceStatus {
  const found = Object.values(REMITTANCE_STATUS).find((s) => s === value)
  return found ?? REMITTANCE_STATUS.UNPAID
}

function toView(
  record: SettlementRecord,
  names: ReadonlyMap<string, string>,
): SettlementView {
  const { settlement_accounts, settlement_items, type, ...rest } = record
  const items = settlement_items.map((item) => ({
    userId: item.user_id,
    displayName: names.get(item.user_id) || EVENT_MESSAGES.UNKNOWN_NAME,
    amount: item.amount,
    status: toStatus(item.status),
  }))
  return {
    settlement: {
      ...rest,
      type:
        type === SETTLEMENT_TYPE.CARPOOL
          ? SETTLEMENT_TYPE.CARPOOL
          : SETTLEMENT_TYPE.GENERAL,
    },
    items: items.sort((a, b) => a.displayName.localeCompare(b.displayName)),
    account: settlement_accounts,
  }
}

export async function fetchSettlements(
  eventId: string,
): Promise<SettlementView[] | null> {
  const [{ data, error }, attendance] = await Promise.all([
    selectSettlements(eventId),
    fetchAttendance(eventId, null),
  ])
  if (!data || !attendance) {
    console.error(SETTLEMENT_LOG_MESSAGES.FETCH, error?.code)
    return null
  }
  const names = new Map(
    attendance.rows.map((row) => [row.userId, row.displayName]),
  )
  return data.map((record) => toView(record, names))
}
