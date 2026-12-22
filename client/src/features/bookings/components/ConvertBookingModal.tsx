import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccess } from '@/features/auth'
import { JobForm, type JobInput } from '@/features/jobs'
import { useSave } from '@/shared/api/useSave'
import { SERVICE_MODES } from '@/shared/constants'
import { Modal } from '@/shared/ui'
import type { Booking, Branch } from '@/shared/types'
import { today } from '@/shared/utils/format'
import { convertBooking } from '../api'
import { BookingSummary } from './BookingSummary'

function jobDetails(booking: Booking) {
  const requested = booking.serviceRequested?.[0]?.name
  return {
    vehicleNumber: booking.vehicleNumber ?? '',
    brand: booking.vehicleBrand ?? '',
    model: booking.vehicleModel ?? '',
    customerName: booking.customerName,
    customerPhone: booking.customerPhone,
    serviceInDate: today(),
    branch: (booking.branch as Branch | undefined)?._id ?? '',
    serviceMode: requested && SERVICE_MODES.includes(requested) ? requested : 'General Service',
    complaint: booking.serviceNote ?? '',
    status: 'Received',
  }
}

export function ConvertBookingModal({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  const { isEmployee } = useAccess()
  const navigate = useNavigate()
  const [initialData] = useState(() => jobDetails(booking))
  const convert = useSave({
    mutationFn: (job: JobInput) => convertBooking(booking._id, job),
    invalidates: ['bookings', 'jobs', 'notifications', 'reports'],
    success: data => `Job ${data.job.jobNo} created from booking!`,
    onSuccess: () => {
      onClose()
      if (isEmployee) navigate('/portal/jobs')
    },
  })

  return (
    <Modal open onClose={onClose} title={`${isEmployee ? 'Accept' : 'Convert'} Booking: ${booking.bookingRef}`} wide>
      <div className="space-y-4">
        <BookingSummary booking={booking} />
        <p className="text-xs text-amber bg-amber/5 border border-amber/15 rounded-lg px-3 py-2">
          Fill in the additional details to create a job card from this booking.
        </p>
        <JobForm
          initialData={initialData}
          // useSave shows the error; the form only needs to know when saving ends
          onSubmit={async job => {
            await Promise.allSettled([convert.mutateAsync(job)])
          }}
          allowSpares={false}
        />
      </div>
    </Modal>
  )
}
