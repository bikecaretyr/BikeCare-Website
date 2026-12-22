import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useState } from 'react'
import type { Navigation } from '../../navigation'
import { Brand } from './Brand'
import { NavList } from './NavList'

const KEY = 'bms-sidebar-collapsed'

/** The menu beside the page on wide screens */
export function Sidebar({ navigation }: { navigation: Navigation }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(KEY) === '1')
  const toggle = () => {
    localStorage.setItem(KEY, collapsed ? '0' : '1')
    setCollapsed(!collapsed)
  }
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose

  return (
    <aside
      className={`hidden shrink-0 flex-col border-r border-border bg-surface transition-[width] lg:flex ${collapsed ? 'w-[68px]' : 'w-60'}`}
    >
      <div className={`flex h-16 items-center border-b border-border px-4 ${collapsed ? 'justify-center px-0' : ''}`}>
        <Brand subtitle={navigation.logoSubtitle} compact={collapsed} />
      </div>
      <NavList sections={navigation.sections} collapsed={collapsed} />
      <div className="border-t border-border p-2">
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
          className={`btn-ghost w-full ${collapsed ? 'px-0' : 'justify-start px-3'}`}
        >
          <Icon size={18} aria-hidden />
          {!collapsed && 'Collapse'}
        </button>
      </div>
    </aside>
  )
}
