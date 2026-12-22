import type { Booking } from '@/shared/types'
import { fmtDate } from '@/shared/utils/format'

export function BookingSummary({ booking }: { booking: Booking }) {
  return (
    <div className="bg-surface-2 rounded-lg p-3 text-sm space-y-1 break-words">
      <div>
        <span className="text-subtle">Customer: </span>
        <span className="font-bold">{booking.customerName}</span>
      </div>
      <div>
        <span className="text-subtle">Phone: </span>
        {booking.customerPhone}
      </div>
      <div>
        <span className="text-subtle">Preferred Date: </span>
        {fmtDate(booking.preferredDate)}
      </div>
      {booking.serviceNote && (
        <div>
          <span className="text-subtle">Service Note: </span>
          {booking.serviceNote}
        </div>
      )}
      {booking.vehicleNumber && (
        <div>
          <span className="text-subtle">Vehicle: </span>
          {booking.vehicleNumber} {booking.vehicleBrand}
        </div>
      )}
    </div>
  )
}
