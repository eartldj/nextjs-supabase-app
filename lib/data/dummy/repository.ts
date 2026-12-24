// 더미 데이터 구현. 화면은 이 파일을 직접 import하지 않고 lib/data/repository.ts의 타입만 쓴다.
import type { DataRepository } from '@/lib/data/repository'
import {
  canManageEvent,
  canViewEvent,
  findAccount,
  findEvent,
  isAdmin,
  isGroupMember,
} from './access'
import {
  buildAdminDashboard,
  buildAttendance,
  buildCarpoolViews,
  buildEventDetail,
  buildGroupDetail,
  buildGroupSummaries,
  buildHomeEvents,
  buildInvitePreview,
  buildNoticeViews,
  buildRemitTodos,
  buildRespondTodos,
  buildSettlementViews,
} from './views'
import { DUMMY_SCENARIO, type DummyScenarioKey } from './config'
import { applyScenario } from './scenarios'
import { createDummySeed, type DummySeed } from './seed'

type Clock = () => Date

// 보는 사람에게 보이는 이벤트만 돌려준다. 없거나 권한이 없으면 null
function getVisibleEvent(
  seed: DummySeed,
  viewerId: string | null,
  eventId: string,
) {
  const event = findEvent(seed, eventId)
  if (!event || !canViewEvent(seed, viewerId, event)) return null
  return event
}

function createHomeAndGroupMethods(
  seed: DummySeed,
  now: Clock,
): Pick<DataRepository, 'getHomeData' | 'getGroupDetail'> {
  return {
    async getHomeData(viewerId) {
      if (viewerId === null) return null
      const visible = seed.events.filter((event) =>
        canViewEvent(seed, viewerId, event),
      )
      const upcoming = buildHomeEvents(seed, viewerId, now(), visible)
      return {
        upcoming,
        todos: [
          ...buildRespondTodos(upcoming),
          ...buildRemitTodos(seed, viewerId),
        ],
        groups: buildGroupSummaries(seed, viewerId),
      }
    },

    async getGroupDetail(viewerId, groupId) {
      if (viewerId === null || !isGroupMember(seed, groupId, viewerId)) {
        return null
      }
      const group = seed.groups.find((candidate) => candidate.id === groupId)
      return group ? buildGroupDetail(seed, group, viewerId, now()) : null
    },
  }
}

function createEventMethods(
  seed: DummySeed,
): Pick<DataRepository, 'getEventDetail' | 'getAttendance' | 'listNotices'> {
  return {
    async getEventDetail(viewerId, eventId) {
      const event = getVisibleEvent(seed, viewerId, eventId)
      return event ? buildEventDetail(seed, event, viewerId) : null
    },

    async getAttendance(viewerId, eventId) {
      const event = getVisibleEvent(seed, viewerId, eventId)
      return event ? buildAttendance(seed, event, viewerId) : null
    },

    async listNotices(viewerId, eventId) {
      const event = getVisibleEvent(seed, viewerId, eventId)
      return event ? buildNoticeViews(seed, event.id) : null
    },
  }
}

function createCarpoolAndSettlementMethods(
  seed: DummySeed,
): Pick<DataRepository, 'listCarpools' | 'listSettlements'> {
  return {
    async listCarpools(viewerId, eventId) {
      const event = getVisibleEvent(seed, viewerId, eventId)
      return event ? buildCarpoolViews(seed, event.id) : null
    },

    async listSettlements(viewerId, eventId) {
      const event = getVisibleEvent(seed, viewerId, eventId)
      if (!event) return null
      const canManage = canManageEvent(event, viewerId)
      return buildSettlementViews(seed, event.id, viewerId, canManage)
    },
  }
}

function createAccountAndInviteMethods(
  seed: DummySeed,
  now: Clock,
): Pick<
  DataRepository,
  'getAdminDashboard' | 'getOwnSettings' | 'getInvitePreview'
> {
  return {
    async getInvitePreview(inviteCode) {
      return buildInvitePreview(seed, inviteCode)
    },

    async getAdminDashboard(viewerId) {
      if (!isAdmin(seed, viewerId)) return null
      return buildAdminDashboard(seed, now())
    },

    async getOwnSettings(viewerId) {
      if (viewerId === null) return null
      const account = findAccount(seed, viewerId)
      return account
        ? { displayName: account.display_name, email: account.email }
        : null
    },
  }
}

// 시드는 생성 시점의 기준 시각으로 만들고, 예정·지난 구분은 호출 시점의 시각으로 한다
export function createDummyRepository(
  now: Clock = () => new Date(),
  scenario: DummyScenarioKey = DUMMY_SCENARIO.DEFAULT,
): DataRepository {
  const seed = applyScenario(createDummySeed(now()), scenario)
  return {
    ...createHomeAndGroupMethods(seed, now),
    ...createEventMethods(seed),
    ...createCarpoolAndSettlementMethods(seed),
    ...createAccountAndInviteMethods(seed, now),
  }
}
