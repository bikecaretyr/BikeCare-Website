import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useBookings = (params: api.BookingListParams = {}) =>
  useQuery({ queryKey: ['bookings', 'list', params], queryFn: () => api.listBookings(params) })
