import { AccessDenied } from '@/components/access-denied'
import { AdminEntry } from '@/components/admin/admin-entry'
import { LogoutButton } from '@/components/logout-button'
import { DisplayNameForm } from '@/components/settings/display-name-form'
import { ThemeSwitcher } from '@/components/theme-switcher'
import { PAGE_TITLES } from '@/lib/constants/pages'
import { SETTINGS_MESSAGES } from '@/lib/constants/settings-messages'
import { getRequestContext } from '@/lib/data'

const THEME_SECTION_TITLE = '화면 테마'

// 이메일은 본인에게만 보이는 읽기 전용 값이다.
function EmailField({ email }: { email: string }) {
  return (
    <section className="flex flex-col gap-2">
      <p className="text-sm font-medium">{SETTINGS_MESSAGES.EMAIL_LABEL}</p>
      <p className="text-sm">{email}</p>
      <p className="text-xs text-muted-foreground">
        {SETTINGS_MESSAGES.EMAIL_HELP}
      </p>
    </section>
  )
}

function LogoutSection() {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">
        {SETTINGS_MESSAGES.LOGOUT_SECTION}
      </h2>
      <div>
        <LogoutButton />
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
      <h1 className="text-xl font-semibold">{PAGE_TITLES.SETTINGS}</h1>
      <DisplayNameForm initialName={settings.displayName} />
      <EmailField email={settings.email} />
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">{THEME_SECTION_TITLE}</h2>
        <ThemeSwitcher />
      </section>
      <AdminEntry />
      <LogoutSection />
    </div>
  )
}
