import { PartyPopper } from 'lucide-react'
import Image from 'next/image'

// 카드 상단 커버. 모임 이미지가 없으면 기본 아이콘을 보여 준다.
export function InviteCover({ src }: { src: string | null }) {
  return (
    <div className="relative flex aspect-[2/1] w-full items-center justify-center bg-muted text-muted-foreground">
      {src ? (
        <Image src={src} alt="" fill unoptimized className="object-cover" />
      ) : (
        <PartyPopper aria-hidden className="size-12" />
      )}
    </div>
  )
}
