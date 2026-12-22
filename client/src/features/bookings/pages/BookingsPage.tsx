import { CalendarDays } from 'lucide-react'
import { RotateCw } from 'lucide-react'
import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { usePagedList } from '@/shared/api/usePagedList'
import { BOOKING_STATUSES } from '@/shared/constants'
import { FilterBar, PageHeader, Pagination, QueryState, SearchInput } from '@/shared/ui'
import type { Booking } from '@/shared/types'
import { listBookings } from '../api'
import { BookingList } from '../components/BookingList'
import { ConvertBookingModal } from '../components/ConvertBookingModal'
import { RejectBookingModal } from '../components/RejectBookingModal'
import { useBookingStatus } from '../components/useBookingStatus'

export function BookingsPage() {
  const { isEmployee } = useAccess()
  const [status, setStatus] = useState<Booking['status'] | ''>('Pending')
  const [search, setSearch] = useState('')
  const [converting, setConverting] = useState<Booking | null>(null)
  const [rejecting, setRejecting] = useState<Booking | null>(null)
  const list = usePagedList(['bookings'], listBookings, { status, search })
  const confirm = useBookingStatus('Booking confirmed')

  return (
    <div className="space-y-4">
      <PageHeader title="Service Bookings" />
      <FilterBar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search ref, customer, phone, vehicle..." />
        <select
          className="input"
          aria-label="Status"
          value={status}
          onChange={e => setStatus(e.target.value as Booking['status'] | '')}
        >
          {BOOKING_STATUSES.map(s => (
            <option key={s}>{s}</option>
          ))}
          <option value="">All</option>
        </select>
        <button type="button" className="btn-outline" onClick={() => list.refetch()}>
          <RotateCw size={15} aria-hidden />
          Refresh
        </button>
      </FilterBar>
      <QueryState
        isLoading={list.isLoading}
        error={list.error}
        onRetry={list.refetch}
        isEmpty={list.rows.length === 0}
        emptyIcon={<CalendarDays size={26} />}
        emptyText={status === 'Pending' && !search ? 'No pending bookings' : 'No bookings found'}
      >
        <div className={isEmployee ? '' : 'md:card'}>
          <BookingList
            bookings={list.rows}
            busy={confirm.isPending}
            onConfirm={booking => confirm.mutate({ id: booking._id, status: 'Confirmed' })}
            onReject={setRejecting}
            onConvert={setConverting}
          />
          <Pagination page={list.page} pages={list.pages} total={list.total} onPage={list.setPage} />
        </div>
      </QueryState>
      {rejecting && <RejectBookingModal booking={rejecting} onClose={() => setRejecting(null)} />}
      {converting && <ConvertBookingModal booking={converting} onClose={() => setConverting(null)} />}
    </div>
  )
}
