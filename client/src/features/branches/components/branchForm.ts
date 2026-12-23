import type { Branch } from '@/shared/types'
import type { BranchInput } from '../api'

export const branchForm = (branch?: Branch) => ({
  name: branch?.name ?? '',
  code: branch?.code ?? '',
  street: branch?.address?.street ?? '',
  city: branch?.address?.city || 'Trichy',
  pincode: branch?.address?.pincode ?? '',
  phone: branch?.phone ?? '',
  phoneType: branch?.phoneType || 'landline',
  whatsapp: branch?.whatsapp ?? '',
  open: branch?.workingHours?.open || '08:00',
  close: branch?.workingHours?.close || '20:00',
  mapsUrl: branch?.googleMapsUrl ?? '',
})

export type BranchForm = ReturnType<typeof branchForm>

export const branchInput = (form: BranchForm): BranchInput => ({
  name: form.name,
  code: form.code.toUpperCase(),
  address: { street: form.street, city: form.city, pincode: form.pincode },
  phone: form.phone,
  phoneType: form.phoneType,
  whatsapp: form.whatsapp,
  googleMapsUrl: form.mapsUrl,
  workingHours: { open: form.open, close: form.close },
})
