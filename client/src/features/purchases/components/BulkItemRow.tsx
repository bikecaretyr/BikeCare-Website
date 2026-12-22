import { useState } from 'react'
import { useDebounced } from '@/shared/hooks/useDebounced'
import { SearchSelect } from '@/shared/ui'
import { usePurchasableParts } from '../queries'

export interface BulkItem {
  key: number
  partId: string
  label: string
  qty: string
  purchaseCost: string
  sellingPrice: string
}

let lastKey = 0
export const emptyBulkItem = (): BulkItem => ({
  key: ++lastKey,
  partId: '',
  label: '',
  qty: '1',
  purchaseCost: '',
  sellingPrice: '',
})

interface BulkItemRowProps {
  item: BulkItem
  branch?: string
  subtotal: number
  onChange: (changes: Partial<BulkItem>) => void
  onNewPart: () => void
  onRemove?: () => void
}

export function BulkItemRow({ item, branch, subtotal, onChange, onNewPart, onRemove }: BulkItemRowProps) {
  const [search, setSearch] = useState('')
  const { data: parts = [], isFetching } = usePurchasableParts(branch, useDebounced(search))
  const options = parts.map(p => ({ value: p._id, label: `${p.partNumber} — ${p.partName}` }))

  const number = (field: 'qty' | 'purchaseCost' | 'sellingPrice', label: string, min = 0) => (
    <td className="px-3 py-2">
      <input
        className="input text-xs"
        type="number"
        min={min}
        aria-label={label}
        placeholder="0"
        value={item[field]}
        onChange={e => onChange({ [field]: e.target.value })}
      />
    </td>
  )

  return (
    <tr className="border-t border-border">
      <td className="px-3 py-2">
        <div className="flex gap-1">
          <SearchSelect
            value={item.partId}
            selectedLabel={item.label}
            options={options}
            onSearch={setSearch}
            loading={isFetching}
            onChange={partId => onChange({ partId, label: options.find(o => o.value === partId)?.label ?? '' })}
            placeholder="Type to search parts..."
            className="flex-1"
          />
          <button
            type="button"
            className="btn-outline px-1.5 py-0.5 text-[10px] whitespace-nowrap shrink-0"
            onClick={onNewPart}
            title="Add new part"
          >
            + New
          </button>
        </div>
      </td>
      {number('qty', 'Quantity', 1)}
      {number('purchaseCost', 'Purchase cost')}
      {number('sellingPrice', 'Selling price')}
      <td className="px-3 py-2 text-right text-gray-300 font-mono">₹{subtotal.toLocaleString()}</td>
      <td className="px-3 py-2">
        {onRemove && (
          <button
            className="text-red-400 hover:text-red-300 text-base leading-none"
            onClick={onRemove}
            title="Remove item"
          >
            ×
          </button>
        )}
      </td>
    </tr>
  )
}
