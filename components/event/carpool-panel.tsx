import { AccessDenied } from '@/components/access-denied'
import { CarpoolRideButton } from '@/components/event/carpool-ride-button'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { EVENT_STATUS, RESPONSE_STATUS } from '@/lib/constants/status'
import type {
  CarpoolView,
  DataRepository,
  EventDetail,
} from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'

type CarpoolPanelProps = {
  eventId: string
  viewerId: string | null
  repository: DataRepository
}

function RiderNames({ view }: { view: CarpoolView }) {
  if (view.riders.length === 0) {
    return (
      <p className="text-muted-foreground">
        {EVENT_MESSAGES.CARPOOL_NO_RIDERS}
      </p>
    )
  }
  return <p>{view.riders.map((rider) => rider.displayName).join(', ')}</p>
}

function CarpoolHeader({ view }: { view: CarpoolView }) {
  const { carpool, driverName } = view
  return (
    <CardHeader>
      <CardTitle className="text-base">
        {EVENT_MESSAGES.CARPOOL_DRIVER}: {driverName}
      </CardTitle>
      <p className="text-sm text-muted-foreground">
        {EVENT_MESSAGES.CARPOOL_DEPARTURE} {carpool.departure_place} ·{' '}
        {formatKoreanDateTime(carpool.departure_at)}
      </p>
    </CardHeader>
  )
}

function CarpoolSeats({ view }: { view: CarpoolView }) {
  const { carpool, remainingSeats } = view
  return (
    <>
      <p className="text-sm">
        {EVENT_MESSAGES.CARPOOL_SEATS_LEFT} {remainingSeats} /{' '}
        {carpool.seat_count}
      </p>
      <div className="text-sm">
        <p className="font-medium">{EVENT_MESSAGES.CARPOOL_RIDERS}</p>
        <RiderNames view={view} />
      </div>
    </>
  )
}

function CarpoolCard({
  view,
  viewerId,
  canAct,
}: {
  view: CarpoolView
  viewerId: string | null
  canAct: boolean
}) {
  const { carpool, riders, remainingSeats } = view
  const isRider = riders.some((rider) => rider.userId === viewerId)
  const isDriverViewer = carpool.driver_id === viewerId
  return (
    <Card>
      <CarpoolHeader view={view} />
      <CardContent className="flex flex-col gap-3">
        <CarpoolSeats view={view} />
        {viewerId !== null && !isDriverViewer && (
          <CarpoolRideButton
            canRide={canAct && !isRider}
            isRider={isRider}
            isFull={remainingSeats <= 0}
          />
        )}
      </CardContent>
    </Card>
  )
}

// 참석 응답과 이벤트 상태에 따라 카풀 변경 가능 여부를 정한다 (취소된 이벤트는 변경 불가).
function canActOnCarpool(detail: EventDetail): boolean {
  const isCancelled = detail.event.status === EVENT_STATUS.CANCELLED
  return detail.myStatus === RESPONSE_STATUS.ATTENDING && !isCancelled
}

function CarpoolList({
  views,
  viewerId,
  canAct,
}: {
  views: CarpoolView[]
  viewerId: string | null
  canAct: boolean
}) {
  if (views.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {EVENT_MESSAGES.CARPOOL_EMPTY}
      </p>
    )
  }
  return views.map((view) => (
    <CarpoolCard
      key={view.carpool.id}
      view={view}
      viewerId={viewerId}
      canAct={canAct}
    />
  ))
}

// 카풀 탭. 참석으로 응답한 사람만 차량을 등록하거나 탑승할 수 있다.
export async function CarpoolPanel({
  eventId,
  viewerId,
  repository,
}: CarpoolPanelProps) {
  const [carpools, detail] = await Promise.all([
    repository.listCarpools(viewerId, eventId),
    repository.getEventDetail(viewerId, eventId),
  ])
  if (!carpools || !detail) return <AccessDenied />

  const canAct = canActOnCarpool(detail)
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold">{EVENT_MESSAGES.CARPOOL_TITLE}</h2>
      {!canAct && (
        <p className="text-sm text-muted-foreground">
          {EVENT_MESSAGES.CARPOOL_ATTENDING_ONLY}
        </p>
      )}
      {canAct && (
        <Button type="button" variant="outline" className="self-start">
          {EVENT_MESSAGES.CARPOOL_REGISTER}
        </Button>
      )}
      <CarpoolList views={carpools} viewerId={viewerId} canAct={canAct} />
    </section>
  )
}
