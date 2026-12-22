import { useVendors } from '@/features/vendors'

interface VendorSelectProps {
  value: string
  onChange: (vendorId: string) => void
  /** Offers only shared vendors and this branch's own */
  branch?: string
}

export function VendorSelect({ value, onChange, branch }: VendorSelectProps) {
  const { data: vendors = [], error } = useVendors(branch)

  return (
    <>
      <select className="input" aria-label="Vendor" value={value} onChange={e => onChange(e.target.value)}>
        <option value="">Select vendor</option>
        {vendors.map(v => (
          <option key={v._id} value={v._id}>
            {v.name}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-400">{error.message}</p>}
    </>
  )
}
