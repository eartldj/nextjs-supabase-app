import Image from 'next/image'

import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'

const THUMB_SIZE = 64
const AVATAR_SIZE = 32

// 이미지가 없을 때는 회색 칸에 안내 문구를 보여 준다 (업로드 기능은 범위 밖).
export function EventThumb({
  src,
  title,
}: {
  src: string | null
  title: string
}) {
  if (!src) {
    return (
      <span
        aria-label={ADMIN_MESSAGES.THUMB_FALLBACK}
        className="flex size-16 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] text-muted-foreground"
      >
        {ADMIN_MESSAGES.THUMB_FALLBACK}
      </span>
    )
  }
  return (
    <Image
      src={src}
      alt={title}
      width={THUMB_SIZE}
      height={THUMB_SIZE}
      unoptimized
      className="size-16 shrink-0 rounded-md object-cover"
    />
  )
}

// 아바타가 없으면 이름의 첫 글자를 보여 준다.
export function Avatar({ src, name }: { src: string | null; name: string }) {
  if (!src) {
    return (
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium"
      >
        {name.slice(0, 1)}
      </span>
    )
  }
  return (
    <Image
      src={src}
      alt=""
      width={AVATAR_SIZE}
      height={AVATAR_SIZE}
      unoptimized
      className="size-8 shrink-0 rounded-full"
    />
  )
}
