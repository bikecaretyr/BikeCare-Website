import * as Dialog from '@radix-ui/react-dialog'
import { Menu, Phone, X } from 'lucide-react'
import { useState } from 'react'
import { usePublicBranches } from '@/features/publicSite'
import { BUSINESS } from '@/shared/constants'
import { SECTION_LINKS } from './links'
import { Logo } from './Logo'

function Announcement() {
  const count = usePublicBranches().data?.length
  return (
    <div className="bg-brand px-4 py-1.5 text-center text-xs font-semibold text-black">
      <Phone size={12} aria-hidden className="mr-1.5 inline" />
      Call for instant booking:{' '}
      <a href="tel:04327223224" className="underline">
        {BUSINESS.phone}
      </a>
      {!!count && (
        <span className="hidden sm:inline">
          {' '}
          | Now serving {count} {count === 1 ? 'branch' : 'branches'} in Trichy
        </span>
      )}
    </div>
  )
}

function MobileMenu() {
  const [open, setOpen] = useState(false)
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="btn-icon lg:hidden" aria-label="Open menu">
        <Menu size={24} aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 animate-fade-in bg-black/70" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 right-0 z-50 flex w-80 max-w-[85vw] animate-fade-in flex-col border-l border-border bg-surface p-6 text-fg outline-none"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <Dialog.Close className="btn-icon mb-4 self-end" aria-label="Close menu">
            <X size={24} aria-hidden />
          </Dialog.Close>
          {SECTION_LINKS.map(link => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="display border-b border-border py-4 text-2xl hover:text-brand-ink"
            >
              {link.label}
            </a>
          ))}
          <a href="/login" className="btn-primary mt-6">
            Staff Login
          </a>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function Navbar() {
  return (
    <>
      <Announcement />
      <header className="sticky top-0 z-40 border-b border-border bg-bg/90 px-4 backdrop-blur sm:px-6">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4">
          <Logo />
          <nav aria-label="Sections" className="hidden items-center gap-7 lg:flex">
            {SECTION_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-semibold text-muted transition-colors hover:text-brand-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href="/login" className="btn-outline hidden sm:inline-flex">
              Staff Login
            </a>
            <MobileMenu />
          </div>
        </div>
      </header>
    </>
  )
}
