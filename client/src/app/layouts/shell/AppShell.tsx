import { useEffect, useState } from 'react'
import type { Navigation } from '../../navigation'
import { PageOutlet } from '../../PageOutlet'
import { BottomNav } from './BottomNav'
import { CommandPalette } from './CommandPalette'
import { Drawer } from './Drawer'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

/** The frame around every signed-in page */
export function AppShell({ navigation, bottomNav }: { navigation: Navigation; bottomNav?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey)) return
      event.preventDefault()
      setSearching(open => !open)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="flex h-dvh overflow-hidden">
      <a href="#content" className="btn-primary sr-only z-50 focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
        Skip to content
      </a>
      <Sidebar navigation={navigation} />
      <Drawer navigation={navigation} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar navigation={navigation} onMenu={() => setMenuOpen(true)} onSearch={() => setSearching(true)} />
        <main id="content" tabIndex={-1} className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="mx-auto w-full max-w-screen-2xl p-3 sm:p-5 lg:p-6">
            <PageOutlet />
          </div>
        </main>
        {bottomNav && <BottomNav navigation={navigation} onMore={() => setMenuOpen(true)} />}
      </div>
      <CommandPalette navigation={navigation} open={searching} onOpenChange={setSearching} />
    </div>
  )
}
