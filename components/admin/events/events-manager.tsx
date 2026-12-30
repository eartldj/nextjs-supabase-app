'use client'

import { useMemo, useState } from 'react'

import { ModalDialog } from '@/components/modal-dialog'
import { ActionNotice } from '@/components/admin/action-notice'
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

function RestoreDialog({ manager }: { manager: EventManager }) {
  return (
    <ConfirmDialog
      open={manager.restoreTarget !== null}
      onOpenChange={(open) => {
        if (!open) manager.dismissRestore()
      }}
      title={ADMIN_MESSAGES.RESTORE_EVENT_TITLE}
      description={ADMIN_MESSAGES.RESTORE_EVENT_DESCRIPTION}
      confirmLabel={ADMIN_MESSAGES.RESTORE_EVENT_CONFIRM}
      onConfirm={manager.confirmRestore}
    />
  )
}

// 상세 창과 취소·복구 확인 창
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
      <RestoreDialog manager={manager} />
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
      <ActionNotice message={manager.notice} />
      <EventTable
        rows={visible}
        onDetail={manager.openDetail}
        onCancel={manager.askCancel}
        onRestore={manager.askRestore}
        isPending={manager.isPending}
      />
      <EventDialogs manager={manager} />
    </div>
  )
}
