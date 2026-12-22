import { useSave } from '@/shared/api/useSave'
import type { Booking } from '@/shared/types'
import { updateBooking } from '../api'

interface StatusChange {
  id: string
  status: Booking['status']
  adminNote?: string
}

export const useBookingStatus = (success: string, onSuccess?: () => void) =>
  useSave({
    mutationFn: ({ id, ...input }: StatusChange) => updateBooking(id, input),
    invalidates: ['bookings', 'notifications', 'reports'],
    success,
    onSuccess,
  })
