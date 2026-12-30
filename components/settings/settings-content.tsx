import { AccessDenied } from '@/components/access-denied'
import { AdminEntry } from '@/components/admin/admin-entry'
import { LogoutRow } from '@/components/logout-row'
import { ProfileAvatar } from '@/components/profile-avatar'
import { DisplayNameForm } from '@/components/settings/display-name-form'
import { PAGE_TITLES } from '@/lib/constants/pages'
import { SETTINGS_MESSAGES } from '@/lib/constants/settings-messages'
import { getRequestContext } from '@/lib/data'
import type { OwnSettings } from '@/lib/data/repository'
import { formatKoreanDate } from '@/lib/format-datetime'

// 프로필 사진 옆에 이름, 이메일, 가입일을 간단히 보여 준다.
function ProfileSummary({ settings }: { settings: OwnSettings }) {
  // 가입 때 이름을 받지 않은 계정은 비어 있다
  const name = settings.displayName || SETTINGS_MESSAGES.DISPLAY_NAME_MISSING
  return (
    <section className="flex items-center gap-4">
      <ProfileAvatar src={settings.avatarUrl} name={name} />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="truncate text-xl font-bold">{name}</p>
        <p className="truncate text-sm text-muted-foreground">
          {settings.email}
        </p>
        <p className="text-sm text-muted-foreground">
          {formatKoreanDate(settings.joinedAt)}{' '}
          {SETTINGS_MESSAGES.JOINED_SUFFIX}
        </p>
      </div>
    </section>
  )
}

// 설정 본문. 데이터는 요청 시점에 읽는다 (Suspense 안에서 렌더링).
export async function SettingsContent() {
  const { viewerId, repository } = await getRequestContext()
  const settings = await repository.getOwnSettings(viewerId)
  if (!settings) return <AccessDenied />

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-bold">{PAGE_TITLES.SETTINGS}</h1>
      <ProfileSummary settings={settings} />
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">
          {SETTINGS_MESSAGES.PROFILE_EDIT_TITLE}
        </h2>
        <DisplayNameForm initialName={settings.displayName} />
      </section>
      <nav className="flex flex-col">
        <AdminEntry />
        <LogoutRow />
      </nav>
    </div>
  )
}
