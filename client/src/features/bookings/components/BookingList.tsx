import { Bike, MapPin } from 'lucide-react'
import { useAccess } from '@/features/auth'
import { DataList, StatusBadge } from '@/shared/ui'
import type { Booking, Branch } from '@/shared/types'
import { fmtDate } from '@/shared/utils/format'
import { BookingActions, type BookingActionHandlers } from './BookingActions'

const branchName = (booking: Booking) => (booking.branch as Branch | undefined)?.name ?? '—'

function Notes({ booking }: { booking: Booking }) {
  return (
    <>
      {booking.serviceNote && <div className="text-xs text-muted mt-1 italic">"{booking.serviceNote}"</div>}
      {booking.adminNote && <div className="text-xs text-subtle mt-1">Note: {booking.adminNote}</div>}
    </>
  )
}

function BookingCard({ booking, ...handlers }: { booking: Booking } & BookingActionHandlers) {
  return (
    <div className="flex justify-between items-start gap-3">
      <div className="flex-1 min-w-0 break-words">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className="font-heading font-bold text-brand-ink text-sm">{booking.bookingRef}</span>
          <StatusBadge status={booking.status} />
        </div>
        <div className="text-sm font-medium">{booking.customerName}</div>
        <div className="text-xs text-subtle">{booking.customerPhone}</div>
        <div className="text-xs text-muted mt-1 flex items-center gap-1">
          <MapPin size={12} aria-hidden />
          {branchName(booking)} · {fmtDate(booking.preferredDate)}
        </div>
        {booking.vehicleNumber && (
          <div className="text-xs text-muted mt-1 flex items-center gap-1">
            <Bike size={12} aria-hidden />
            {booking.vehicleNumber} {booking.vehicleBrand}
          </div>
        )}
        <Notes booking={booking} />
      </div>
      <div className="shrink-0">
        <BookingActions booking={booking} {...handlers} />
      </div>
    </div>
  )
}

export function BookingList({ bookings, ...handlers }: { bookings: Booking[] } & BookingActionHandlers) {
  const { isEmployee, isGlobal } = useAccess()
  const columns = [
    {
      header: 'Ref',
      cell: (b: Booking) => <span className="font-heading font-bold text-brand-ink text-sm">{b.bookingRef}</span>,
    },
    {
      header: 'Customer',
      cell: (b: Booking) => (
        <>
          <div className="font-semibold text-sm">{b.customerName}</div>
          <Notes booking={b} />
        </>
      ),
    },
    { header: 'Phone', cell: (b: Booking) => b.customerPhone },
    { header: 'Vehicle', cell: (b: Booking) => b.vehicleNumber || '—' },
    ...(isGlobal ? [{ header: 'Branch', cell: branchName, className: 'text-xs text-muted' }] : []),
    { header: 'Date', cell: (b: Booking) => fmtDate(b.preferredDate), className: 'text-xs' },
    { header: 'Status', cell: (b: Booking) => <StatusBadge status={b.status} /> },
    { header: 'Actions', cell: (b: Booking) => <BookingActions booking={b} {...handlers} /> },
  ]

  return (
    <DataList
      rows={bookings}
      rowKey={b => b._id}
      columns={columns}
      card={b => <BookingCard booking={b} {...handlers} />}
      layout={isEmployee ? 'cards' : 'auto'}
    />
  )
}
