import Image from 'next/image'

const AVATAR_SIZE = 80

// 설정 화면용 원형 프로필 사진. 이미지가 없으면 이름 첫 글자를 보여 준다.
export function ProfileAvatar({
  src,
  name,
}: {
  src: string | null
  name: string
}) {
  if (!src) {
    return (
      <span
        aria-hidden
        className="flex size-20 shrink-0 items-center justify-center rounded-full bg-muted text-2xl font-semibold text-muted-foreground"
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
      className="size-20 shrink-0 rounded-full object-cover"
    />
  )
}
