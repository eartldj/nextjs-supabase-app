'use client'

import { useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { HOME_PAGE_SIZE } from '@/lib/constants/layout'
import { PAGINATION_MESSAGES } from '@/lib/constants/ui-messages'
import { paginate } from '@/lib/paginate'

type PagerProps = {
  label: string
  page: number
  totalPages: number
  onChange: (page: number) => void
}

function Pager({ label, page, totalPages, onChange }: PagerProps) {
  return (
    <nav
      aria-label={`${label} ${PAGINATION_MESSAGES.NAV_SUFFIX}`}
      className="flex items-center justify-center gap-3"
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        {PAGINATION_MESSAGES.PREV}
      </Button>
      <span aria-live="polite" className="text-sm text-muted-foreground">
        {page} / {totalPages}
      </span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
      >
        {PAGINATION_MESSAGES.NEXT}
      </Button>
    </nav>
  )
}

// items는 key를 가진 li 목록이다. 서버에서 그린 항목을 받아 보여 줄 페이지만 고른다
export function PagedList({
  items,
  label,
  pageSize = HOME_PAGE_SIZE,
}: {
  items: ReactNode[]
  label: string
  pageSize?: number
}) {
  const [requested, setRequested] = useState(1)
  const { visible, page, totalPages } = paginate(items, requested, pageSize)
  return (
    <>
      <ul className="flex flex-col gap-2">{visible}</ul>
      {totalPages > 1 && (
        <Pager
          label={label}
          page={page}
          totalPages={totalPages}
          onChange={setRequested}
        />
      )}
    </>
  )
}
