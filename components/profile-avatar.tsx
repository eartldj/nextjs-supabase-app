import Image from 'next/image'

const AVATAR_SIZES = {
  sm: { pixels: 40, box: 'size-10', text: 'text-base' },
  lg: { pixels: 80, box: 'size-20', text: 'text-2xl' },
} as const

type AvatarSize = keyof typeof AVATAR_SIZES

function AvatarInitial({ name, size }: { name: string; size: AvatarSize }) {
  const { box, text } = AVATAR_SIZES[size]
  return (
    <span
      aria-hidden
      className={`flex ${box} shrink-0 items-center justify-center rounded-full bg-muted ${text} font-semibold text-muted-foreground`}
    >
      {name.slice(0, 1)}
    </span>
  )
}

// 원형 프로필 사진. 이미지가 없으면 이름 첫 글자를 보여 준다.
export function ProfileAvatar({
  src,
  name,
  size = 'lg',
}: {
  src: string | null
  name: string
  size?: AvatarSize
}) {
  const { pixels, box } = AVATAR_SIZES[size]
  if (!src) return <AvatarInitial name={name} size={size} />
  return (
    <Image
      src={src}
      alt=""
      width={pixels}
      height={pixels}
      unoptimized
      className={`${box} shrink-0 rounded-full object-cover`}
    />
  )
}
