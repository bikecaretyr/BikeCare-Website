import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { usePagedList } from '@/shared/api/usePagedList'
import { BOOKING_STATUSES } from '@/shared/constants'
import { Pagination, QueryState, SearchInput } from '@/shared/ui'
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
    <div className="space-y-4 max-w-7xl">
      <h1 className="page-title">📅 Service Bookings</h1>
      <div className="flex flex-wrap gap-2">
        <select
          className="input w-auto text-xs"
          aria-label="Status"
          value={status}
          onChange={e => setStatus(e.target.value as Booking['status'] | '')}
        >
          {BOOKING_STATUSES.map(s => (
            <option key={s}>{s}</option>
          ))}
          <option value="">All</option>
        </select>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search ref, customer, phone, vehicle..."
          className="flex-1 min-w-[10rem] sm:max-w-xs text-xs"
        />
        <button type="button" className="btn-outline px-3 text-xs" aria-label="Refresh" onClick={() => list.refetch()}>
          ↺
        </button>
      </div>
      <QueryState
        isLoading={list.isLoading}
        error={list.error}
        onRetry={list.refetch}
        isEmpty={list.rows.length === 0}
        emptyIcon="📅"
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
