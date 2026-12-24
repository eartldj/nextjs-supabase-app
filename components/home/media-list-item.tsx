import Link from 'next/link'
import type { ReactNode } from 'react'

import { Thumbnail } from '@/components/thumbnail'

type MediaListItemProps = {
  href: string
  imageUrl: string | null
  title: string
  // 제목 아래 한 줄 요약
  summary: string
  // 제목 오른쪽 배지 등
  trailing?: ReactNode
}

// 썸네일, 제목, 요약을 가진 목록 카드. 카드 전체가 링크다.
export function MediaListItem({
  href,
  imageUrl,
  title,
  summary,
  trailing,
}: MediaListItemProps) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg border bg-card p-3 hover:bg-accent"
    >
      <Thumbnail src={imageUrl} name={title} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-medium">{title}</span>
          {trailing}
        </div>
        <span className="break-keep text-sm text-muted-foreground">
          {summary}
        </span>
      </div>
    </Link>
  )
}
