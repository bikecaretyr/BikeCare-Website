import { useState, type FormEvent } from 'react'
import { useSave } from '@/shared/api/useSave'
import { toast } from '@/shared/ui'
import { today } from '@/shared/utils/format'
import { createBookingRequest, type BookingRequest } from '../api'
import { usePublicBranches } from '../queries'

export type BookingValues = Required<Omit<BookingRequest, 'serviceRequested'>>

const emptyBooking = (): BookingValues => ({
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  vehicleNumber: '',
  vehicleBrand: '',
  vehicleModel: '',
  serviceNote: '',
  preferredDate: today(),
  branchId: '',
})

function problemWith(booking: BookingValues) {
  const { customerName, customerPhone, branchId, preferredDate } = booking
  if (!customerName.trim() || !customerPhone || !branchId || !preferredDate) return 'Please fill required fields'
  if (!/^[6-9]\d{9}$/.test(customerPhone)) return 'Enter a valid 10-digit phone number'
  if (preferredDate < today()) return 'Preferred date cannot be in the past'
  return null
}

export function useBookingForm() {
  const branches = usePublicBranches()
  const [values, setValues] = useState(emptyBooking)
  const [bookingRef, setBookingRef] = useState('')
  // The first branch is preselected until the visitor picks one
  const booking = { ...values, branchId: values.branchId || branches.data?.[0]?._id || '' }

  const save = useSave({
    mutationFn: createBookingRequest,
    invalidates: ['bookings'],
    onSuccess: data => setBookingRef(data.bookingRef),
  })

  return {
    values: booking,
    set: (field: keyof BookingValues, value: string) => setValues(v => ({ ...v, [field]: value })),
    submit: (event: FormEvent) => {
      event.preventDefault()
      const problem = problemWith(booking)
      if (problem) toast(problem, 'error')
      else save.mutate(booking)
    },
    isSaving: save.isPending,
    bookingRef,
    bookAnother: () => setBookingRef(''),
    branches,
  }
}

export type BookingForm = ReturnType<typeof useBookingForm>
