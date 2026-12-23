import { useSave } from '@/shared/api/useSave'
import { Spinner, toast } from '@/shared/ui'
import type { JobCard } from '@/shared/types'
import { lookupVehicle } from '../api'

interface VehicleInputProps {
  value: string
  onChange: (value: string) => void
  /** Called with the last visit of a returning vehicle; omit to skip the lookup */
  onFound?: (lastVisit: JobCard) => void
}

export function VehicleInput({ value, onChange, onFound }: VehicleInputProps) {
  const lookup = useSave({
    mutationFn: lookupVehicle,
    onSuccess: ({ data }) => {
      if (!data || !onFound) return
      onFound(data)
      toast('Returning customer — details filled in', 'success')
    },
  })

  return (
    <div className="relative">
      <input
        className="input uppercase pr-8"
        placeholder="TN59AB1234"
        aria-label="Vehicle Number"
        value={value}
        onChange={e => onChange(e.target.value.toUpperCase())}
        onBlur={() => {
          if (onFound && value.length >= 4) lookup.mutate(value)
        }}
      />
      {lookup.isPending && (
        <span className="absolute right-2 top-1/2 -translate-y-1/2">
          <Spinner size="sm" />
        </span>
      )}
    </div>
  )
}
