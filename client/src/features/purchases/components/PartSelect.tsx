import { useState } from 'react'
import { useDebounced } from '@/shared/hooks/useDebounced'
import { SearchSelect } from '@/shared/ui'
import type { Part } from '@/shared/types'
import { usePurchasableParts } from '../queries'

export const partLabel = (part: Part) => `${part.partNumber} — ${part.partName}`

interface PartSelectProps {
  value: string
  label: string
  branch?: string
  onChange: (partId: string, label: string) => void
}

/** Finds a part of the branch on the server */
export function PartSelect({ value, label, branch, onChange }: PartSelectProps) {
  const [search, setSearch] = useState('')
  const { data: parts = [], isFetching, error } = usePurchasableParts(branch, useDebounced(search))
  const options = parts.map(p => ({ value: p._id, label: partLabel(p) }))

  return (
    <div className="flex-1 min-w-0">
      <SearchSelect
        value={value}
        selectedLabel={label}
        options={options}
        onSearch={setSearch}
        loading={isFetching}
        onChange={id => onChange(id, options.find(o => o.value === id)?.label ?? '')}
        placeholder="Type to search parts..."
      />
      {error && <p className="mt-1 text-xs text-red-400">{error.message}</p>}
    </div>
  )
}
