import * as Tooltip from '@radix-ui/react-tooltip'
import { NavLink } from 'react-router-dom'
import { useSummary } from '@/features/notifications'
import type { NavItem, Navigation } from '../../navigation'

interface NavListProps {
  sections: Navigation['sections']
  collapsed?: boolean
  onNavigate?: () => void
}

function ItemLink({ item, collapsed, onNavigate }: { item: NavItem } & Omit<NavListProps, 'sections'>) {
  const { data: summary } = useSummary()
  const count = item.badge ? (summary?.[item.badge] ?? 0) : 0
  const Icon = item.icon

  const link = (
    <NavLink
      to={item.path}
      end
      onClick={onNavigate}
      aria-label={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        `relative flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${collapsed ? 'justify-center px-0' : ''} ${isActive ? 'bg-brand/15 font-semibold text-brand-ink' : 'text-muted hover:bg-surface-2 hover:text-fg'}`
      }
    >
      <Icon size={18} className="shrink-0" aria-hidden />
      {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
      {count > 0 &&
        (collapsed ? (
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-600" />
        ) : (
          <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white">{count}</span>
        ))}
    </NavLink>
  )

  if (!collapsed) return link
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <div>{link}</div>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="right"
          className="z-50 rounded-md bg-fg px-2 py-1 text-xs font-medium text-bg shadow-pop"
        >
          {item.label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}

export function NavList({ sections, collapsed, onNavigate }: NavListProps) {
  return (
    <Tooltip.Provider delayDuration={100}>
      <nav aria-label="Main" className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
        {sections.map(section => (
          <div key={section.label} className="space-y-1">
            {!collapsed && (
              <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-subtle">{section.label}</div>
            )}
            {section.items.map(item => (
              <ItemLink key={item.path} item={item} collapsed={collapsed} onNavigate={onNavigate} />
            ))}
          </div>
        ))}
      </nav>
    </Tooltip.Provider>
  )
}
