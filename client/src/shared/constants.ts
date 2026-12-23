export const BRANDS = ['Hero', 'Honda', 'Bajaj', 'TVS', 'Yamaha', 'Suzuki', 'Royal Enfield', 'KTM', 'Ather', 'Other']

export const SERVICE_MODES = [
  'General Service',
  'Engine Repair',
  'Tyre Change',
  'Electrical Work',
  'Body Work',
  'Full Service',
  'Other',
]

export const JOB_STATUSES = ['Received', 'In Progress', 'Ready', 'Delivered', 'Cancelled'] as const

export const PAYMENT_MODES = ['Cash', 'UPI', 'Card'] as const
/** What a job can be marked with */
export const JOB_PAYMENT_MODES = [...PAYMENT_MODES, 'Credit'] as const

export const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Rejected', 'Completed', 'Cancelled'] as const

export const BUSINESS = {
  name: 'Balaji Motors Bike Care',
  shortName: 'Balaji Motors',
  phone: '04327 223 224',
  email: 'bikecaretyr@gmail.com',
}
