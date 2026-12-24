import {
  FilterSelect,
  SearchField,
  type FilterOption,
} from '@/components/admin/admin-filter-controls'
import { FILTER_ALL, type FilterValue } from '@/lib/admin/filter'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { EVENT_PHASE, type EventPhase } from '@/lib/constants/status'

const PHASE_OPTIONS: FilterOption<EventPhase>[] = [
  { value: FILTER_ALL, label: ADMIN_MESSAGES.FILTER_ALL },
  { value: EVENT_PHASE.UPCOMING, label: ADMIN_MESSAGES.FILTER_UPCOMING },
  { value: EVENT_PHASE.PAST, label: ADMIN_MESSAGES.FILTER_PAST },
  { value: EVENT_PHASE.CANCELLED, label: ADMIN_MESSAGES.FILTER_CANCELLED },
]

export function EventFilters({
  query,
  phase,
  onQuery,
  onPhase,
}: {
  query: string
  phase: FilterValue<EventPhase>
  onQuery: (value: string) => void
  onPhase: (value: FilterValue<EventPhase>) => void
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <SearchField value={query} onChange={onQuery} />
      <FilterSelect
        label={ADMIN_MESSAGES.FILTER_PHASE_LABEL}
        value={phase}
        options={PHASE_OPTIONS}
        onChange={onPhase}
      />
    </div>
  )
}
