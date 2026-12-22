import * as Radix from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'

/** An open dropdown closes on Escape first, not the dialog around it */
export function keepForDropdown(event: KeyboardEvent) {
  if ((event.target as HTMLElement | null)?.getAttribute('aria-expanded') === 'true') event.preventDefault()
}

interface OverlayProps {
  /** Read out to screen readers; the content shows its own heading */
  title: string
  onClose: () => void
  id: string
  className: string
  /** While true, Escape is ignored so that unsaved changes are not thrown away */
  locked?: boolean
  children: ReactNode
}

/** A full-screen view over the page, such as a printable bill */
export function Overlay({ title, onClose, id, className, locked, children }: OverlayProps) {
  return (
    <Radix.Root open onOpenChange={open => !open && onClose()}>
      <Radix.Portal>
        <Radix.Content
          id={id}
          className={`${className} outline-none`}
          aria-describedby={undefined}
          // The view itself takes the focus: its first button may be at the foot of a long page
          onOpenAutoFocus={event => {
            event.preventDefault()
            ;(event.target as HTMLElement).focus()
          }}
          onEscapeKeyDown={event => {
            if (locked) event.preventDefault()
            else keepForDropdown(event)
          }}
          onInteractOutside={event => event.preventDefault()}
        >
          <Radix.Title className="sr-only">{title}</Radix.Title>
          {children}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  )
}
