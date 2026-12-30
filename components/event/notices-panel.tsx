import { AccessDenied } from '@/components/access-denied'
import { NoticeComposer } from '@/components/event/notice-composer'
import { NoticeCopyButton } from '@/components/event/notice-copy-button'
import { NoticeOwnerControls } from '@/components/event/notice-owner-controls'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import type {
  DataRepository,
  EventDetail,
  NoticeView,
} from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'

type NoticesPanelProps = {
  eventId: string
  viewerId: string | null
  repository: DataRepository
}

function NoticeBody({ notice }: { notice: NoticeView }) {
  return (
    <>
      <p className="whitespace-pre-line text-sm">{notice.content}</p>
      <p className="text-xs text-muted-foreground">
        {EVENT_MESSAGES.NOTICE_AUTHOR_PREFIX} {notice.authorName} ·{' '}
        {formatKoreanDateTime(notice.created_at)}
      </p>
    </>
  )
}

function OwnerNotice({
  notice,
  event,
}: {
  notice: NoticeView
  event: EventDetail['event']
}) {
  return (
    <NoticeOwnerControls
      eventId={event.id}
      noticeId={notice.id}
      content={notice.content}
    >
      <NoticeBody notice={notice} />
      <NoticeCopyButton
        eventId={event.id}
        eventTitle={event.title}
        startsAtText={formatKoreanDateTime(event.starts_at)}
        location={event.location}
        content={notice.content}
      />
    </NoticeOwnerControls>
  )
}

function NoticeItem({
  notice,
  detail,
}: {
  notice: NoticeView
  detail: EventDetail
}) {
  const { event, canManage } = detail
  return (
    <li className="flex flex-col gap-2 border-b pb-3 last:border-b-0">
      {canManage ? (
        <OwnerNotice notice={notice} event={event} />
      ) : (
        <NoticeBody notice={notice} />
      )}
    </li>
  )
}

function NoticeList({
  notices,
  detail,
}: {
  notices: NoticeView[]
  detail: EventDetail
}) {
  if (notices.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {EVENT_MESSAGES.NOTICE_EMPTY}
      </p>
    )
  }
  return (
    <ul className="flex flex-col gap-3">
      {notices.map((notice) => (
        <NoticeItem key={notice.id} notice={notice} detail={detail} />
      ))}
    </ul>
  )
}

// 공지 목록은 최신순이다. 작성·수정·삭제와 문구 복사는 주최자에게만 보인다.
export async function NoticesPanel({
  eventId,
  viewerId,
  repository,
}: NoticesPanelProps) {
  const [notices, detail] = await Promise.all([
    repository.listNotices(viewerId, eventId),
    repository.getEventDetail(viewerId, eventId),
  ])
  if (!notices || !detail) return <AccessDenied />

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold">{EVENT_MESSAGES.NOTICE_TITLE}</h2>
      {detail.canManage && <NoticeComposer eventId={eventId} />}
      <NoticeList notices={notices} detail={detail} />
    </section>
  )
}
