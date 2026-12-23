import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccess } from '@/features/auth'
import { JobForm, useDeliveringSave } from '@/features/jobs'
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
  const convert = useDeliveringSave({
    save: input => convertBooking(booking._id, input).then(data => data.job),
    invalidates: ['bookings', 'notifications'],
    success: job => `Job ${job.jobNo} created from booking!`,
    onDone: () => {
      onClose()
      if (isEmployee) navigate('/portal/jobs')
    },
  })

  return (
    <>
      <Modal open onClose={onClose} title={`${isEmployee ? 'Accept' : 'Convert'} Booking: ${booking.bookingRef}`} wide>
        <div className="space-y-4">
          <BookingSummary booking={booking} />
          <p className="text-xs text-brand-ink bg-brand/5 border border-brand/15 rounded-lg px-3 py-2">
            Fill in the additional details to create a job card from this booking.
          </p>
          <JobForm initialData={initialData} lockBranch onSubmit={convert.submit} allowSpares={false} />
        </div>
      </Modal>
      {convert.prompt}
    </>
  )
}
