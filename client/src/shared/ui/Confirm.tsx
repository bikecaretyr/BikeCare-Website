import { FormActions } from './FormActions'
import { Modal } from './Modal'

export function Confirm({
  open,
  onClose,
  onConfirm,
  title,
  message,
  danger,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  danger?: boolean
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="mb-3 text-sm text-muted">{message}</p>
      <FormActions>
        <button type="button" className="btn-outline" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className={danger ? 'btn-danger' : 'btn-primary'}
          onClick={() => {
            onConfirm()
            onClose()
          }}
        >
          Confirm
        </button>
      </FormActions>
    </Modal>
  )
}
