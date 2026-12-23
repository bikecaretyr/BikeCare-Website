import { expect, test } from 'vitest'
import { branchMapUrl } from './maps'

const address = { street: '12 Main Rd', city: 'Trichy', state: 'Tamil Nadu', pincode: '621010' }

test('a saved map link is used as it is', () => {
  expect(branchMapUrl({ googleMapsUrl: 'https://maps.app.goo.gl/x', address })).toBe('https://maps.app.goo.gl/x')
})

test('a link that is not https is never used', () => {
  expect(branchMapUrl({ googleMapsUrl: 'javascript:alert(1)' })).toBeUndefined()
})

test('without a link, the address is searched for', () => {
  const url = new URL(branchMapUrl({ address })!)
  expect(url.searchParams.get('query')).toBe('12 Main Rd, Trichy, Tamil Nadu, 621010')
})

test('a branch with no place to look for has no map', () => {
  expect(branchMapUrl({ address: { state: 'Tamil Nadu' } })).toBeUndefined()
  expect(branchMapUrl({})).toBeUndefined()
})
