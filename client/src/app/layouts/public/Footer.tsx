import { LogoFull } from '@/shared/ui'
import { BUSINESS } from '@/shared/constants'
import { SECTION_LINKS } from './links'

const COLUMNS = [
  {
    title: 'Services',
    links: ['General Service', 'Engine Repair', 'Tyre Change', 'Electrical Work'].map(label => ({
      href: '/#services',
      label,
    })),
  },
  { title: 'Quick Links', links: [...SECTION_LINKS.slice(1, 4), { href: '/login', label: 'Staff Login' }] },
  {
    title: 'Contact',
    links: [
      { href: 'tel:04327223224', label: BUSINESS.phone },
      { href: `mailto:${BUSINESS.email}`, label: BUSINESS.email },
    ],
  },
]

export function Footer() {
  return (
    <footer className="bg-surface">
      <div aria-hidden className="hazard h-2" />
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 md:pb-8">
        <div className="mb-10 grid grid-cols-2 gap-8 lg:grid-cols-4">
          <div className="col-span-2 space-y-3 lg:col-span-1">
            <LogoFull className="w-36" />
            <p className="text-sm text-muted">Trichy's trusted two-wheeler service center since 2007.</p>
          </div>
          {COLUMNS.map(column => (
            <div key={column.title} className="min-w-0">
              <h2 className="display mb-3 text-lg text-brand-ink">{column.title}</h2>
              <ul className="space-y-2">
                {column.links.map(link => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="break-words text-sm text-muted transition-colors hover:text-brand-ink"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-5 text-xs text-subtle">
          <span>© 2026 Balaji Motors Bike Care. All rights reserved.</span>
          <a href="https://github.com/Yashwanth-10" target="_blank" rel="noreferrer">
            Built by Dinatos
          </a>
        </div>
      </div>
    </footer>
  )
}
