import type { Branch } from '@/shared/types'

/** Google Maps, searching for a place by its address */
export const mapSearch = (place: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`

/** The branch's saved map link, or a search for its address. Nothing when neither is known */
export function branchMapUrl({ googleMapsUrl, address }: Pick<Branch, 'googleMapsUrl' | 'address'>) {
  if (googleMapsUrl?.startsWith('https://')) return googleMapsUrl
  if (!address?.street && !address?.city) return undefined
  return mapSearch([address.street, address.city, address.state, address.pincode].filter(Boolean).join(', '))
}
