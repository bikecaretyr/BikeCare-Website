import { Modal } from '@/shared/ui'

export function CreditNoteBill({ onClose }: { saleId: string; creditNoteId: string; onClose: () => void }) {
  return (
    <Modal open onClose={onClose} title="Credit note">
      <p className="text-sm text-gray-400">The credit note is not available yet.</p>
    </Modal>
  )
}
