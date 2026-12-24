import Image from 'next/image'

const THUMB_SIZE = 64

// 정사각형 썸네일. 이미지가 없으면 이름 첫 글자를 보여 준다.
export function Thumbnail({ src, name }: { src: string | null; name: string }) {
  if (!src) {
    return (
      <span
        aria-hidden
        className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-muted text-xl font-semibold text-muted-foreground"
      >
        {name.slice(0, 1)}
      </span>
    )
  }
  return (
    <Image
      src={src}
      alt=""
      width={THUMB_SIZE}
      height={THUMB_SIZE}
      unoptimized
      className="size-16 shrink-0 rounded-lg object-cover"
    />
  )
}
