import * as Radix from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { keepForDropdown } from './Dialog'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  wide?: boolean
}

/** A sheet from the bottom on phones, a centred dialog above that */
export function Modal({ open, onClose, title, children, wide }: ModalProps) {
  return (
    <Radix.Root open={open} onOpenChange={next => !next && onClose()}>
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-50 animate-fade-in bg-black/60 backdrop-blur-sm" />
        <Radix.Content
          aria-describedby={undefined}
          onEscapeKeyDown={keepForDropdown}
          className={`fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[94dvh] w-full animate-fade-in flex-col rounded-t-2xl border border-border bg-surface text-fg shadow-pop outline-none sm:bottom-auto sm:top-[4dvh] sm:max-h-[92dvh] sm:rounded-2xl ${wide ? 'sm:w-[min(72rem,calc(100%-2rem))]' : 'sm:w-[min(32rem,calc(100%-2rem))]'}`}
        >
          <div className="card-header shrink-0 sm:px-5">
            <Radix.Title className="card-title text-lg">{title}</Radix.Title>
            <Radix.Close className="btn-icon -mr-2" aria-label="Close">
              <X size={20} aria-hidden />
            </Radix.Close>
          </div>
          <div className="dialog-body min-h-0 flex-1 overflow-y-auto p-4 sm:px-5">{children}</div>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  )
}
