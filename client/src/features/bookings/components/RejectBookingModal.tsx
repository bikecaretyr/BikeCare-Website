import { useState } from 'react'
import { Field, FormActions, Modal, Spinner } from '@/shared/ui'
import type { Booking } from '@/shared/types'
import { useBookingStatus } from './useBookingStatus'

export function RejectBookingModal({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  const [note, setNote] = useState('')
  const reject = useBookingStatus('Booking rejected', onClose)

  return (
    <Modal open onClose={onClose} title="Reject Booking">
      <div className="space-y-3">
        <p className="text-sm text-gray-400">
          Optionally provide a reason — this will be visible in the booking record.
        </p>
        <Field label="Reason (optional)">
          <textarea
            className="input resize-none"
            rows={3}
            placeholder="e.g. Slot unavailable, customer did not respond..."
            value={note}
            onChange={e => setNote(e.target.value)}
          />
        </Field>
        <FormActions>
          <button type="button" className="btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-danger"
            disabled={reject.isPending}
            onClick={() => reject.mutate({ id: booking._id, status: 'Rejected', adminNote: note })}
          >
            {reject.isPending ? <Spinner size="sm" /> : 'Reject Booking'}
          </button>
        </FormActions>
      </div>
    </Modal>
  )
}
