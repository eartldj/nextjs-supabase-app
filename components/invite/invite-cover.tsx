import { PartyPopper } from 'lucide-react'

// 카드 상단 커버. 참여 전에는 모임·이벤트 이미지를 알리지 않으므로 기본 아이콘만 보여 준다.
export function InviteCover() {
  return (
    <div className="flex aspect-[2/1] w-full items-center justify-center bg-muted text-muted-foreground">
      <PartyPopper aria-hidden className="size-12" />
    </div>
  )
}
