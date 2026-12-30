import { AccessDenied } from '@/components/access-denied'
import { EventForm } from '@/components/event/event-form'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { PAGE_TITLES } from '@/lib/constants/pages'
import { getRequestContext } from '@/lib/data'

type EventNewContentProps = {
  groupId: Promise<string | undefined>
}

const EMPTY_EVENT_INPUT = {
  title: '',
  startsAt: '',
  location: '',
  description: '',
  capacity: '',
}

// 모임 이벤트는 모임 주최자만 만들 수 있다. 화면에서는 권한이 없으면 안내만 보여 준다.
export async function EventNewContent({ groupId }: EventNewContentProps) {
  const id = await groupId
  const { viewerId, repository } = await getRequestContext()
  let groupLabel: string = EVENT_MESSAGES.FORM_GROUP_SINGLE
  if (id) {
    const detail = await repository.getGroupDetail(viewerId, id)
    if (!detail?.isOwner) return <AccessDenied />
    groupLabel = detail.group.name
  }
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">{PAGE_TITLES.EVENT_NEW}</h1>
      <EventForm
        initial={EMPTY_EVENT_INPUT}
        submitLabel={EVENT_MESSAGES.FORM_SUBMIT_NEW}
        groupLabel={groupLabel}
        target={{ mode: 'create', groupId: id ?? null }}
      />
    </div>
  )
}
