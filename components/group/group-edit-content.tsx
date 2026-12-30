import { AccessDenied } from '@/components/access-denied'
import { GroupForm } from '@/components/group/group-form'
import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import { getRequestContext } from '@/lib/data'

// 모임 수정 본문. 주최자만 열 수 있다 (저장도 DB가 주최자만 허용한다).
export async function GroupEditContent({
  params,
}: {
  params: Promise<{ groupId: string }>
}) {
  const { groupId } = await params
  const { viewerId, repository } = await getRequestContext()
  const detail = await repository.getGroupDetail(viewerId, groupId)
  if (!detail?.isOwner) return <AccessDenied />

  const { group } = detail
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">{GROUP_MESSAGES.EDIT_TITLE}</h1>
      <GroupForm
        initial={{
          groupId: group.id,
          name: group.name,
          description: group.description ?? '',
        }}
      />
    </div>
  )
}
