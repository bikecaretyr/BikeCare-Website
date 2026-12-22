import { Modal } from '@/shared/ui'
import type { Sale } from '@/shared/types'
import { SaleForm } from './SaleForm'

export function SaleFormModal({ onClose, onSaved }: { onClose: () => void; onSaved: (sale: Sale) => void }) {
  return (
    <Modal open onClose={onClose} title="New Sale">
      <SaleForm onClose={onClose} onSaved={onSaved} />
    </Modal>
  )
}
