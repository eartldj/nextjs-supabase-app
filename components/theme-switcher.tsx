'use client'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Laptop, Moon, Sun, type LucideIcon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'

// 서버 렌더링 시에는 false, 클라이언트 하이드레이션 이후에는 true를 반환해
// 테마 값이 서버와 달라 생기는 hydration mismatch를 막는다.
const subscribeToMount = () => () => {}
const getMountedOnClient = () => true
const getMountedOnServer = () => false

const ICON_SIZE = 16

const THEME_ICONS: Record<string, LucideIcon> = {
  light: Sun,
  dark: Moon,
  system: Laptop,
}

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Laptop },
] as const

function CurrentThemeIcon({ theme }: { theme: string | undefined }) {
  const Icon = THEME_ICONS[theme ?? 'system'] ?? Laptop
  return <Icon key={theme} size={ICON_SIZE} className="text-muted-foreground" />
}

function ThemeOptions({
  theme,
  onChange,
}: {
  theme: string | undefined
  onChange: (value: string) => void
}) {
  return (
    <DropdownMenuRadioGroup value={theme} onValueChange={onChange}>
      {THEME_OPTIONS.map(({ value, label, Icon }) => (
        <DropdownMenuRadioItem key={value} className="flex gap-2" value={value}>
          <Icon size={ICON_SIZE} className="text-muted-foreground" />{' '}
          <span>{label}</span>
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  )
}

function ThemeMenu() {
  const { theme, setTheme } = useTheme()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size={'sm'}>
          <CurrentThemeIcon theme={theme} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-content" align="start">
        <ThemeOptions theme={theme} onChange={setTheme} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const ThemeSwitcher = () => {
  const mounted = useSyncExternalStore(
    subscribeToMount,
    getMountedOnClient,
    getMountedOnServer,
  )
  if (!mounted) {
    return null
  }
  return <ThemeMenu />
}

export { ThemeSwitcher }
