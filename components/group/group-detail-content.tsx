import { AccessDenied } from '@/components/access-denied'
import { GroupEventsSection } from '@/components/group/group-events-section'
import { InviteLinkSection } from '@/components/group/invite-link-section'
import { MembersSection } from '@/components/group/members-section'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { buildInvitePath } from '@/lib/constants/routes'
import { getRequestContext } from '@/lib/data'
import type { GroupDetail } from '@/lib/data/repository'

type GroupDetailContentProps = {
  params: Promise<{ groupId: string }>
}

function GroupHeader({ group }: { group: GroupDetail['group'] }) {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="text-xl font-semibold">{group.name}</h1>
      <p className="whitespace-pre-line text-sm text-muted-foreground">
        {group.description ?? GROUP_MESSAGES.DESCRIPTION_EMPTY}
      </p>
    </header>
  )
}

// 모임 상세 본문. 멤버와 주최자만 열 수 있다 (나머지는 안내 화면).
export async function GroupDetailContent({ params }: GroupDetailContentProps) {
  const { groupId } = await params
  const { viewerId, repository } = await getRequestContext()
  const detail = await repository.getGroupDetail(viewerId, groupId)
  if (!detail) return <AccessDenied />

  const { group, isOwner, inviteCode, members, upcomingEvents, pastEvents } =
    detail
  return (
    <div className="flex flex-col gap-8">
      <GroupHeader group={group} />
      {inviteCode && (
        <InviteLinkSection
          groupId={group.id}
          path={buildInvitePath(inviteCode)}
          isOwner={isOwner}
        />
      )}
      <MembersSection members={members} />
      <GroupEventsSection
        groupId={group.id}
        upcoming={upcomingEvents}
        past={pastEvents}
        isOwner={isOwner}
      />
    </div>
  )
}
