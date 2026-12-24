import { MediaListItem } from '@/components/home/media-list-item'
import { HOME_MESSAGES } from '@/lib/constants/home-messages'
import { buildGroupPath } from '@/lib/constants/routes'
import type { GroupSummary } from '@/lib/data/repository'

function GroupItem({ group }: { group: GroupSummary }) {
  return (
    <li>
      <MediaListItem
        href={buildGroupPath(group.id)}
        imageUrl={group.imageUrl}
        title={group.name}
        summary={`${group.memberCount}${HOME_MESSAGES.MEMBER_COUNT_SUFFIX}`}
      />
    </li>
  )
}

export function GroupSection({ groups }: { groups: GroupSummary[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">{HOME_MESSAGES.GROUPS_TITLE}</h2>
      {groups.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {HOME_MESSAGES.GROUPS_EMPTY}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {groups.map((group) => (
            <GroupItem key={group.id} group={group} />
          ))}
        </ul>
      )}
    </section>
  )
}
