import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { Navigation } from '../../navigation'
import { Brand } from './Brand'
import { NavList } from './NavList'

/** The menu on phones and tablets */
export function Drawer({ navigation, open, onClose }: { navigation: Navigation; open: boolean; onClose: () => void }) {
  return (
    <Dialog.Root open={open} onOpenChange={next => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 animate-fade-in bg-black/60 lg:hidden" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] animate-fade-in flex-col border-r border-border bg-surface text-fg shadow-pop outline-none lg:hidden"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <div className="flex h-16 items-center justify-between gap-2 border-b border-border px-4">
            <Brand subtitle={navigation.logoSubtitle} />
            <Dialog.Close className="btn-icon" aria-label="Close menu">
              <X size={20} aria-hidden />
            </Dialog.Close>
          </div>
          <NavList sections={navigation.sections} onNavigate={onClose} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
