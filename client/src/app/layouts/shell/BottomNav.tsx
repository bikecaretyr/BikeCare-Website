import { Ellipsis } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import type { Navigation } from '../../navigation'

const TAB = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold'

/** The main pages within thumb reach on phones; "More" opens the whole menu */
export function BottomNav({ navigation, onMore }: { navigation: Navigation; onMore: () => void }) {
  const { pathname } = useLocation()
  const items = navigation.sections.flatMap(s => s.items).filter(i => i.primary)
  const elsewhere = !items.some(i => i.path === pathname)

  return (
    <nav
      aria-label="Quick"
      className="flex shrink-0 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {items.map(({ path, label, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end
          className={({ isActive }) => `${TAB} ${isActive ? 'text-brand-ink' : 'text-subtle'}`}
        >
          <Icon size={20} aria-hidden />
          {label}
        </NavLink>
      ))}
      <button type="button" onClick={onMore} className={`${TAB} ${elsewhere ? 'text-brand-ink' : 'text-subtle'}`}>
        <Ellipsis size={20} aria-hidden />
        More
      </button>
    </nav>
  )
}
