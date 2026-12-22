import type { Service } from '@/shared/types'

export const CATEGORIES = ['General', 'Repair', 'Electrical', 'Body', 'Tyres', 'Full Service', 'Other']

export const PRICE_TYPES: { value: Service['priceType']; label: string }[] = [
  { value: 'fixed', label: 'Fixed' },
  { value: 'starting_from', label: 'Starting From' },
  { value: 'on_request', label: 'On Request' },
]
