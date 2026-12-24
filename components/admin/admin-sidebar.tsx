'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import {
  SidebarAccount,
  type SidebarAccountProps,
} from '@/components/admin/sidebar-account'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import { ADMIN_NAV_ITEMS, type AdminNavItem } from '@/lib/constants/admin-nav'

const ACTIVE_CLASS = 'bg-slate-700 text-white'
const INACTIVE_CLASS = 'text-slate-300 hover:bg-slate-800 hover:text-white'

function isActive(pathname: string, item: AdminNavItem): boolean {
  if (item.exact) return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

function AdminNavLink({
  item,
  active,
}: {
  item: AdminNavItem
  active: boolean
}) {
  const { Icon } = item
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm ${active ? ACTIVE_CLASS : INACTIVE_CLASS}`}
    >
      <Icon aria-hidden className="size-4" />
      <span>{item.label}</span>
    </Link>
  )
}

// 왼쪽 메뉴. 좁은 화면에서는 위쪽 가로 메뉴로 바뀐다.
export function AdminSidebar(account: SidebarAccountProps) {
  const pathname = usePathname()
  return (
    <aside className="flex flex-col gap-4 bg-slate-900 p-4 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0">
      <p className="px-3 text-lg font-bold text-white">
        {ADMIN_MESSAGES.BRAND}
      </p>
      <nav
        aria-label={ADMIN_MESSAGES.SITE_TITLE}
        className="flex gap-1 overflow-x-auto md:flex-1 md:flex-col"
      >
        {ADMIN_NAV_ITEMS.map((item) => (
          <AdminNavLink
            key={item.href}
            item={item}
            active={isActive(pathname, item)}
          />
        ))}
      </nav>
      <SidebarAccount {...account} />
    </aside>
  )
}
