import { Modal } from '@/shared/ui'

export function SaleBill({ onClose }: { saleId: string; onClose: () => void }) {
  return (
    <Modal open onClose={onClose} title="Sale bill">
      <p className="text-sm text-gray-400">The sale bill is not available yet.</p>
    </Modal>
  )
}
