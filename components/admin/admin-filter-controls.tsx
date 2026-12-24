import { Input } from '@/components/ui/input'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import type { FilterValue } from '@/lib/admin/filter'

export type FilterOption<T extends string> = {
  value: FilterValue<T>
  label: string
}

// 이름이나 제목으로 찾는 검색 칸. 입력할 때마다 목록이 바로 줄어든다.
export function SearchField({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <Input
      type="search"
      aria-label={ADMIN_MESSAGES.SEARCH_PLACEHOLDER}
      placeholder={ADMIN_MESSAGES.SEARCH_PLACEHOLDER}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-9 rounded-md sm:max-w-xs"
    />
  )
}

// 단계나 상태를 고르는 선택 상자.
export function FilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: FilterValue<T>
  options: FilterOption<T>[]
  onChange: (value: FilterValue<T>) => void
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as FilterValue<T>)}
      className="h-9 rounded-md border border-input bg-background px-3 text-sm"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
