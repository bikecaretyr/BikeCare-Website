import { ArrowRight, Check, X } from 'lucide-react'
import { useAccess } from '@/features/auth'
import type { Booking } from '@/shared/types'

export interface BookingActionHandlers {
  busy: boolean
  onConfirm: (booking: Booking) => void
  onReject: (booking: Booking) => void
  onConvert: (booking: Booking) => void
}

/** Employees accept a booking as a job; managers confirm or reject it first */
export function BookingActions({
  booking,
  busy,
  onConfirm,
  onReject,
  onConvert,
}: { booking: Booking } & BookingActionHandlers) {
  const { isEmployee } = useAccess()
  const open = booking.status === 'Pending' || booking.status === 'Confirmed'

  if (isEmployee) {
    if (!open || booking.convertedToJobCard) return null
    return (
      <button type="button" className="btn-primary text-xs px-3 py-1.5" onClick={() => onConvert(booking)}>
        Accept
        <ArrowRight size={14} aria-hidden />
      </button>
    )
  }

  return (
    <div className="flex gap-1.5">
      {booking.status === 'Pending' && (
        <>
          <button
            type="button"
            className="btn-success px-2 py-1 text-xs"
            aria-label="Confirm booking"
            disabled={busy}
            onClick={() => onConfirm(booking)}
          >
            <Check size={15} aria-hidden />
          </button>
          <button
            type="button"
            className="btn-danger px-2 py-1 text-xs"
            aria-label="Reject booking"
            onClick={() => onReject(booking)}
          >
            <X size={15} aria-hidden />
          </button>
        </>
      )}
      {booking.status === 'Confirmed' && !booking.convertedToJobCard && (
        <button
          type="button"
          className="btn-primary px-2 py-1 text-xs whitespace-nowrap"
          onClick={() => onConvert(booking)}
        >
          <ArrowRight size={14} aria-hidden />
          Job
        </button>
      )}
    </div>
  )
}
