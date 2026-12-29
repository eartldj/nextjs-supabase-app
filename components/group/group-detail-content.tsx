import { reissueGroupInviteAction } from '@/app/(main)/(app)/groups/actions'
import { AccessDenied } from '@/components/access-denied'
import { GroupActionBar } from '@/components/group/group-action-bar'
import { GroupEventsSection } from '@/components/group/group-events-section'
import { GroupInfoCard } from '@/components/group/group-info-card'
import { InviteCodeCard } from '@/components/invite/invite-code-card'
import { MembersSection } from '@/components/group/members-section'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { getRequestContext } from '@/lib/data'
import type { GroupDetail } from '@/lib/data/repository'

type GroupDetailContentProps = {
  params: Promise<{ groupId: string }>
}

function GroupHeader({ group }: { group: GroupDetail['group'] }) {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="text-2xl font-bold">{group.name}</h1>
      <p className="whitespace-pre-line text-sm text-muted-foreground">
        {group.description ?? GROUP_MESSAGES.DESCRIPTION_EMPTY}
      </p>
    </header>
  )
}

function GroupInviteCard({ groupId, code }: { groupId: string; code: string }) {
  return (
    <InviteCodeCard
      inviteCode={code}
      reissueDescription={GROUP_MESSAGES.INVITE_REISSUE_DESCRIPTION}
      reissueAction={reissueGroupInviteAction.bind(null, groupId)}
    />
  )
}

function GroupDetailView({ detail }: { detail: GroupDetail }) {
  const { group, isOwner, inviteCode, members } = detail
  return (
    <div className="flex flex-col gap-4">
      <GroupHeader group={group} />
      {isOwner && (
        <GroupActionBar
          groupId={group.id}
          groupName={group.name}
          inviteCode={inviteCode}
        />
      )}
      <GroupInfoCard
        createdAt={group.created_at}
        memberCount={members.length}
      />
      {inviteCode && <GroupInviteCard groupId={group.id} code={inviteCode} />}
      <MembersSection members={members} />
      <GroupEventsSection
        groupId={group.id}
        upcoming={detail.upcomingEvents}
        past={detail.pastEvents}
        isOwner={isOwner}
      />
    </div>
  )
}

// 모임 상세 본문. 멤버와 주최자만 열 수 있다 (나머지는 안내 화면).
export async function GroupDetailContent({ params }: GroupDetailContentProps) {
  const { groupId } = await params
  const { viewerId, repository } = await getRequestContext()
  const detail = await repository.getGroupDetail(viewerId, groupId)
  if (!detail) return <AccessDenied />
  return <GroupDetailView detail={detail} />
}
