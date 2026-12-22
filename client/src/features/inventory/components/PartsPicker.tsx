import { useRef, useState, type KeyboardEvent } from 'react'
import { useDebounced } from '@/shared/hooks/useDebounced'
import { QueryState, toast } from '@/shared/ui'
import type { Part, SpareItem, VendorBatch } from '@/shared/types'
import { itemsTotal } from '@/shared/utils/money'
import { usePickerParts } from '../queries'
import { PartResult } from './PartResult'
import { PickedLine } from './PickedLine'

interface PartsPickerProps {
  branchId?: string
  lines: SpareItem[]
  onChange: (lines: SpareItem[]) => void
  canEditPrice?: boolean
}

const keyOf = (line: SpareItem) => `${line.partId}|${line.vendorBatchId}`

const sellable = (part: Part, search: string) =>
  part.isActive &&
  part.totalStock > 0 &&
  `${part.partNumber} ${part.partName} ${part.brand ?? ''} ${part.shelf ?? ''}`
    .toLowerCase()
    .includes(search.toLowerCase())

// The picker sits inside forms: Enter in one of its boxes, or from a barcode scanner, must not save the form
const ignoreEnter = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && e.target instanceof HTMLInputElement) e.preventDefault()
}

export function PartsPicker({ branchId, lines, onChange, canEditPrice }: PartsPickerProps) {
  const [search, setSearch] = useState('')
  const query = usePickerParts(branchId, useDebounced(search.trim()))
  const parts = (query.data?.rows ?? []).filter(part => sellable(part, search.trim()))

  // Lines present from the start already hold their stock, on top of what the batch has left
  const held = useRef(new Map(lines.map(line => [keyOf(line), line.qty])))
  // Remembered so a line stays limited after a search hides its part
  const batchStock = useRef(new Map<string, number>())
  for (const part of query.data?.rows ?? []) {
    for (const batch of part.vendorBatches) batchStock.current.set(batch._id, batch.stock)
  }

  /** A line may have the batch's stock plus what it already holds */
  const allowed = (line: SpareItem, qty: number) => {
    const most = (held.current.get(keyOf(line)) ?? 0) + (batchStock.current.get(line.vendorBatchId ?? '') ?? 0)
    if (qty <= most) return true
    toast(`Only ${most} in stock from ${line.vendorName}`, 'error')
    return false
  }

  const add = (part: Part, batch: VendorBatch, qty: number) => {
    const line: SpareItem = {
      partId: part._id,
      partNumber: part.partNumber,
      partName: part.partName,
      vendorBatchId: batch._id,
      vendorName: batch.vendorName,
      sellingPrice: batch.sellingPrice,
      qty,
    }
    const existing = lines.find(l => keyOf(l) === keyOf(line))
    if (!allowed(line, qty + (existing?.qty ?? 0))) return
    onChange(existing ? lines.map(l => (l === existing ? { ...l, qty: l.qty + qty } : l)) : [...lines, line])
  }

  const change = (index: number, changes: Partial<SpareItem>) => {
    if (changes.qty !== undefined && !allowed(lines[index], changes.qty)) return
    onChange(lines.map((line, i) => (i === index ? { ...line, ...changes } : line)))
  }

  return (
    <div className="space-y-3" onKeyDown={ignoreEnter}>
      {lines.length > 0 && (
        <div className="space-y-1.5">
          {lines.map((line, i) => (
            <PickedLine
              key={`${keyOf(line)}|${i}`}
              line={line}
              canEditPrice={canEditPrice}
              onChange={changes => change(i, changes)}
              onRemove={() => onChange(lines.filter((_, n) => n !== i))}
            />
          ))}
          <div className="text-xs text-right text-gray-400 pt-1">
            Spares total: <strong className="text-amber text-sm">₹{itemsTotal(lines).toLocaleString()}</strong>
          </div>
        </div>
      )}

      {!branchId ? (
        <p className="text-xs text-gray-600 text-center py-3">Select a branch to see available parts.</p>
      ) : (
        <>
          <input
            className="input text-xs"
            placeholder="Search parts by name, brand or shelf..."
            aria-label="Search parts"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
            <QueryState isLoading={query.isLoading} error={query.error} onRetry={query.refetch}>
              {parts.length === 0 && (
                <p className="text-xs text-gray-600 text-center py-3">No matching parts with stock.</p>
              )}
              {parts.map(part => (
                <PartResult key={part._id} part={part} onAdd={(batch, qty) => add(part, batch, qty)} />
              ))}
            </QueryState>
          </div>
        </>
      )}
    </div>
  )
}
