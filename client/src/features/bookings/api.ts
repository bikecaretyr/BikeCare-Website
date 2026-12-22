import { http, qs } from '@/shared/api/http'
import { toPage, type ListParams } from '@/shared/api/paged'
import type { JobInput } from '@/features/jobs'
import type { Booking, JobCard, Paged } from '@/shared/types'

export interface BookingListParams extends ListParams {
  status?: Booking['status'] | ''
}

export const listBookings = (params: BookingListParams = {}) =>
  http.get<Paged<'bookings', Booking>>(`/bookings${qs(params)}`).then(d => toPage(d, 'bookings'))

export const updateBooking = (id: string, input: { status: Booking['status']; adminNote?: string }) =>
  http.patch<{ message: string; booking: Booking }>(`/bookings/${id}`, input)

/** The booking's own details fill whatever the job input leaves out */
export const convertBooking = (id: string, job: JobInput) =>
  http.post<{ message: string; job: JobCard }>(`/bookings/${id}/convert`, job)
