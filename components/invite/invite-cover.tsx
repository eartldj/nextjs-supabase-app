import { PartyPopper } from 'lucide-react'
import Image from 'next/image'

type InviteCoverProps = {
  src: string | null
  // 비로그인 모임 초대처럼 이름을 알 수 없으면 null
  name: string | null
}

// 카드 상단 커버. 이미지가 없으면 이름 첫 글자, 이름도 없으면 아이콘을 보여 준다.
export function InviteCover({ src, name }: InviteCoverProps) {
  return (
    <div className="relative flex aspect-[2/1] w-full items-center justify-center bg-muted text-muted-foreground">
      {src ? (
        <Image src={src} alt="" fill unoptimized className="object-cover" />
      ) : name ? (
        <span aria-hidden className="text-5xl font-semibold">
          {name.slice(0, 1)}
        </span>
      ) : (
        <PartyPopper aria-hidden className="size-12" />
      )}
    </div>
  )
}
