'use client'

import { useMemo, useState } from 'react'

import { ModalDialog } from '@/components/modal-dialog'
import { EventDetail } from '@/components/admin/events/event-detail'
import { EventFilters } from '@/components/admin/events/event-filters'
import { EventTable } from '@/components/admin/events/event-table'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { filterEvents, FILTER_ALL, type FilterValue } from '@/lib/admin/filter'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import type { EventPhase } from '@/lib/constants/status'
import type { AdminEventRow } from '@/lib/data/repository'
import { useEventManager } from '@/lib/hooks/use-event-manager'

type EventManager = ReturnType<typeof useEventManager>

// 상세 창과 취소 확인 창. 취소 확인 후에도 실제 저장은 DB 연결 단계에서 한다.
function EventDialogs({ manager }: { manager: EventManager }) {
  return (
    <>
      <ModalDialog
        closeLabel={ADMIN_MESSAGES.CLOSE}
        closeContent={ADMIN_MESSAGES.CLOSE}
        open={manager.detail !== null}
        title={ADMIN_MESSAGES.DETAIL}
        onClose={manager.closeDetail}
      >
        {manager.detail && <EventDetail row={manager.detail} />}
      </ModalDialog>
      <ConfirmDialog
        open={manager.cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open) manager.dismissCancel()
        }}
        title={ADMIN_MESSAGES.CANCEL_EVENT_TITLE}
        description={ADMIN_MESSAGES.CANCEL_EVENT_DESCRIPTION}
        confirmLabel={ADMIN_MESSAGES.CANCEL_EVENT_CONFIRM}
        destructive
        onConfirm={manager.confirmCancel}
      />
    </>
  )
}

export function EventsManager({ rows }: { rows: AdminEventRow[] }) {
  const [query, setQuery] = useState('')
  const [phase, setPhase] = useState<FilterValue<EventPhase>>(FILTER_ALL)
  const manager = useEventManager()
  const visible = useMemo(
    () => filterEvents(rows, query, phase),
    [rows, query, phase],
  )

  return (
    <div className="flex flex-col gap-4">
      <EventFilters
        query={query}
        phase={phase}
        onQuery={setQuery}
        onPhase={setPhase}
      />
      {manager.notice && (
        <p role="status" className="text-sm text-muted-foreground">
          {manager.notice}
        </p>
      )}
      <EventTable
        rows={visible}
        onDetail={manager.openDetail}
        onCancel={manager.askCancel}
      />
      <EventDialogs manager={manager} />
    </div>
  )
}
