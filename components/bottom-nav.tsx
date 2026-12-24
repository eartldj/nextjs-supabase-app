'use client'

import type { BottomNavItem } from '@/lib/constants/navigation'
import { BOTTOM_NAV_ITEMS } from '@/lib/constants/navigation'
import {
  BOTTOM_NAV_HEIGHT_CLASS,
  MOBILE_MAX_WIDTH_CLASS,
} from '@/lib/constants/layout'
import { PUBLIC_PATH_PREFIXES } from '@/lib/constants/routes'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const ACTIVE_CLASS = 'text-foreground font-semibold'
const INACTIVE_CLASS = 'text-muted-foreground'

// 하위 경로(예: /groups/new)도 해당 메뉴의 활성 상태로 본다.
function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`)
}

// 비로그인 화면(랜딩, 가입·로그인, 초대 미리보기)에는 하단 메뉴를 두지 않는다.
function isPublicPath(pathname: string): boolean {
  return (
    pathname === '/' ||
    PUBLIC_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  )
}

export function BottomNav() {
  const pathname = usePathname()

  if (isPublicPath(pathname)) {
    return null
  }

  return (
    <nav
      aria-label="하단 메뉴"
      className={`fixed inset-x-0 bottom-0 z-40 mx-auto flex w-full ${MOBILE_MAX_WIDTH_CLASS} ${BOTTOM_NAV_HEIGHT_CLASS} border-t bg-background`}
    >
      {BOTTOM_NAV_ITEMS.map((item) => (
        <BottomNavLink
          key={item.href}
          item={item}
          active={isActivePath(pathname, item.href)}
        />
      ))}
    </nav>
  )
}

function BottomNavLink({
  item,
  active,
}: {
  item: BottomNavItem
  active: boolean
}) {
  const { Icon } = item

  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={`flex flex-1 flex-col items-center justify-center gap-1 text-xs ${active ? ACTIVE_CLASS : INACTIVE_CLASS}`}
    >
      <Icon className="size-5" aria-hidden />
      <span>{item.label}</span>
    </Link>
  )
}
