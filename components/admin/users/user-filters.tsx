import {
  FilterSelect,
  SearchField,
  type FilterOption,
} from '@/components/admin/admin-filter-controls'
import { FILTER_ALL, type FilterValue } from '@/lib/admin/filter'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { USER_STATUS, type UserStatus } from '@/lib/constants/status'

const STATUS_OPTIONS: FilterOption<UserStatus>[] = [
  { value: FILTER_ALL, label: ADMIN_MESSAGES.FILTER_ALL },
  { value: USER_STATUS.ACTIVE, label: ADMIN_MESSAGES.FILTER_ACTIVE },
  { value: USER_STATUS.SUSPENDED, label: ADMIN_MESSAGES.FILTER_SUSPENDED },
]

export function UserFilters({
  query,
  status,
  onQuery,
  onStatus,
}: {
  query: string
  status: FilterValue<UserStatus>
  onQuery: (value: string) => void
  onStatus: (value: FilterValue<UserStatus>) => void
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <SearchField value={query} onChange={onQuery} />
      <FilterSelect
        label={ADMIN_MESSAGES.FILTER_STATUS_LABEL}
        value={status}
        options={STATUS_OPTIONS}
        onChange={onStatus}
      />
    </div>
  )
}
