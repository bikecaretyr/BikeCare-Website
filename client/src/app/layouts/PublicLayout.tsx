import { useForcedTheme } from '@/shared/theme'
import { PageOutlet } from '../PageOutlet'
import { ActionBar } from './public/ActionBar'
import { Footer } from './public/Footer'
import { Navbar } from './public/Navbar'

export default function PublicLayout() {
  useForcedTheme('dark')

  return (
    <div className="flex min-h-full flex-col bg-bg text-fg">
      <Navbar />
      <main className="flex-1">
        <PageOutlet />
      </main>
      <Footer />
      <ActionBar />
    </div>
  )
}
