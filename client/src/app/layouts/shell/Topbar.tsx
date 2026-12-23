import { ChevronRight, Menu, Moon, Search, Sun } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { NotificationBell } from '@/features/notifications'
import { useTheme } from '@/shared/theme'
import { pageCrumbs, type Navigation } from '../../navigation'
import { UserMenu } from './UserMenu'

interface TopbarProps {
  navigation: Navigation
  onMenu: () => void
  onSearch: () => void
}

export function Topbar({ navigation, onMenu, onSearch }: TopbarProps) {
  const { pathname } = useLocation()
  const { theme, toggle } = useTheme()
  const crumbs = pageCrumbs(navigation, pathname)

  return (
    <header className="flex h-16 shrink-0 items-center gap-1 border-b border-border bg-surface px-2 sm:gap-2 sm:px-5">
      <button type="button" className="btn-icon lg:hidden" aria-label="Open menu" onClick={onMenu}>
        <Menu size={22} aria-hidden />
      </button>
      <ol aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
        {crumbs.map((crumb, i) => {
          const last = i === crumbs.length - 1
          return (
            <li
              key={`${i}-${crumb}`}
              aria-current={last ? 'page' : undefined}
              className={`items-center gap-1.5 ${last ? 'flex min-w-0 font-semibold text-fg' : 'hidden text-subtle sm:flex'}`}
            >
              {i > 0 && <ChevronRight size={14} aria-hidden className="hidden shrink-0 text-subtle sm:block" />}
              <span className="truncate">{crumb}</span>
            </li>
          )
        })}
      </ol>
      <button
        type="button"
        className="btn-outline hidden w-56 justify-start px-3 font-normal text-subtle md:flex"
        onClick={onSearch}
      >
        <Search size={16} aria-hidden />
        <span className="flex-1 text-left">Search pages</span>
        <kbd className="rounded border border-border px-1.5 text-[10px]">Ctrl K</kbd>
      </button>
      <button type="button" className="btn-icon md:hidden" aria-label="Search pages" onClick={onSearch}>
        <Search size={19} aria-hidden />
      </button>
      <button
        type="button"
        className="btn-icon"
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        onClick={toggle}
      >
        {theme === 'dark' ? <Sun size={19} aria-hidden /> : <Moon size={19} aria-hidden />}
      </button>
      <NotificationBell />
      <UserMenu profilePath={navigation.profile.path} />
    </header>
  )
}
