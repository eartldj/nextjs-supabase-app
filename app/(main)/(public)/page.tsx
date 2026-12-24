import Link from 'next/link'

import { FeatureCard } from '@/components/landing/feature-card'
import { Button } from '@/components/ui/button'
import { LANDING_MESSAGES } from '@/lib/constants/auth-messages'
import { LANDING_FEATURES } from '@/lib/constants/landing'
import { PAGE_TITLES } from '@/lib/constants/pages'
import { AUTH_LOGIN_PATH, AUTH_SIGN_UP_PATH } from '@/lib/constants/routes'

const START_BUTTON_CLASS = 'h-12 w-full rounded-lg text-base shadow-md'

function LandingHero() {
  return (
    <header className="flex flex-col gap-3 text-center">
      <h1 className="text-3xl font-bold tracking-tight">
        {PAGE_TITLES.LANDING}
      </h1>
      <p className="text-balance break-keep text-muted-foreground">
        {LANDING_MESSAGES.TAGLINE}
      </p>
    </header>
  )
}

// 가입이 주 행동이므로 채운 버튼을 먼저, 로그인은 테두리 버튼으로 둔다.
function LandingActions() {
  return (
    <div className="flex flex-col gap-3">
      <Button asChild className={START_BUTTON_CLASS}>
        <Link href={AUTH_SIGN_UP_PATH}>{LANDING_MESSAGES.SIGN_UP}</Link>
      </Button>
      <Button asChild variant="outline" className={START_BUTTON_CLASS}>
        <Link href={AUTH_LOGIN_PATH}>{LANDING_MESSAGES.LOGIN}</Link>
      </Button>
    </div>
  )
}

export default function Home() {
  return (
    // 레이아웃의 하단 메뉴용 여백(pb-24)은 공개 화면에서 필요 없어 상쇄한다
    <div className="-mb-20 flex flex-1 flex-col gap-8">
      <div className="flex flex-1 flex-col justify-center gap-8">
        <LandingHero />
        <div className="flex flex-col gap-4">
          {LANDING_FEATURES.map((feature) => (
            <FeatureCard key={feature.title} feature={feature} />
          ))}
        </div>
        <LandingActions />
      </div>
      <p className="break-keep text-center text-xs text-muted-foreground">
        {LANDING_MESSAGES.FOOTER}
      </p>
    </div>
  )
}
