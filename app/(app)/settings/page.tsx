import { PagePlaceholder } from '@/components/page-placeholder'
import { ThemeSwitcher } from '@/components/theme-switcher'
import { PAGE_TITLES } from '@/lib/constants/pages'

const THEME_SECTION_TITLE = '화면 테마'

// 테마 전환은 하단 메뉴 대신 설정 화면에 둔다.
export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-8">
      <PagePlaceholder title={PAGE_TITLES.SETTINGS} />
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">{THEME_SECTION_TITLE}</h2>
        <ThemeSwitcher />
      </section>
    </div>
  )
}
