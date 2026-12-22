import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { BranchSelect } from '@/features/branches'
import { useVendors } from '@/features/vendors'
import { useSave } from '@/shared/api/useSave'
import { Field, FormActions, FormGrid, Modal, Spinner, toast } from '@/shared/ui'
import { itemsTotal, lineTotal } from '@/shared/utils/money'
import { createBulkPurchase } from '../api'
import { BulkItemRow, emptyBulkItem, type BulkItem } from './BulkItemRow'
import { NewPartModal } from './NewPartModal'

export function BulkPurchaseModal({ onClose }: { onClose: () => void }) {
  const { isGlobal } = useAccess()
  const { data: vendors = [], error } = useVendors()
  const [branch, setBranch] = useState('')
  const [vendorId, setVendorId] = useState('')
  const [miscCost, setMiscCost] = useState('0')
  const [notes, setNotes] = useState('')
  const [paymentDueDate, setPaymentDueDate] = useState('')
  const [items, setItems] = useState<BulkItem[]>(() => [emptyBulkItem()])
  const [newPartFor, setNewPartFor] = useState<number | null>(null)

  const itemsCost = itemsTotal(items.map(i => ({ sellingPrice: +i.purchaseCost || 0, qty: +i.qty || 0 })))
  const totalCost = itemsCost + (+miscCost || 0)
  const validItems = items.filter(i => i.partId && +i.qty >= 1 && +i.sellingPrice > 0)

  const change = (index: number, changes: Partial<BulkItem>) =>
    setItems(list => list.map((item, i) => (i === index ? { ...item, ...changes } : item)))

  const save = useSave({
    mutationFn: () =>
      createBulkPurchase({
        branch: isGlobal ? branch : undefined,
        vendorId,
        items: validItems.map(i => ({
          partId: i.partId,
          qty: +i.qty,
          purchaseCost: +i.purchaseCost || 0,
          sellingPrice: +i.sellingPrice,
        })),
        miscCost: +miscCost || 0,
        paymentDueDate: paymentDueDate || undefined,
        notes: notes || undefined,
      }),
    invalidates: ['parts', 'purchases', 'reports'],
    success: () => `Bulk purchase of ${validItems.length} item(s) saved — stock updated`,
    onSuccess: onClose,
  })

  const submit = () => {
    if (isGlobal && !branch) return toast('Branch is required', 'error')
    if (!vendorId) return toast('Select a vendor', 'error')
    if (!validItems.length) return toast('Add at least one valid item with part, quantity and selling price', 'error')
    save.mutate()
  }

  return (
    <>
      <Modal open onClose={onClose} title="Bulk Purchase — Multiple Parts from One Vendor" wide>
        <div className="space-y-4">
          <FormGrid cols={3}>
            {isGlobal && (
              <Field label="Branch" required>
                <BranchSelect
                  value={branch}
                  onChange={next => {
                    setBranch(next)
                    setItems([emptyBulkItem()])
                  }}
                />
              </Field>
            )}
            <Field label="Vendor" required>
              <select className="input" value={vendorId} onChange={e => setVendorId(e.target.value)}>
                <option value="">Select vendor</option>
                {vendors.map(v => (
                  <option key={v._id} value={v._id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Payment Due Date">
              <input
                className="input"
                type="date"
                value={paymentDueDate}
                onChange={e => setPaymentDueDate(e.target.value)}
              />
            </Field>
            <Field label="Misc / Transport Cost">
              <input
                className="input"
                type="number"
                min="0"
                value={miscCost}
                onChange={e => setMiscCost(e.target.value)}
              />
            </Field>
          </FormGrid>
          {error && <p className="text-xs text-red-400">{error.message}</p>}

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-200">Purchase Items</h3>
              <button className="btn-outline text-xs px-2 py-1" onClick={() => setItems([...items, emptyBulkItem()])}>
                + Add Item
              </button>
            </div>
            <div className="border border-border rounded-xl overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-surface-2 text-gray-400 text-left">
                    <th className="px-3 py-2 w-[35%]">Part</th>
                    <th className="px-3 py-2 w-[15%]">Qty</th>
                    <th className="px-3 py-2 w-[18%]">Purchase ₹</th>
                    <th className="px-3 py-2 w-[18%]">Selling ₹</th>
                    <th className="px-3 py-2 w-[10%] text-right">Subtotal</th>
                    <th className="px-3 py-2 w-[4%]"></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => (
                    <BulkItemRow
                      key={item.key}
                      item={item}
                      branch={branch || undefined}
                      subtotal={lineTotal(+item.purchaseCost || 0, +item.qty || 0)}
                      onChange={changes => change(i, changes)}
                      onNewPart={() => (isGlobal && !branch ? toast('Branch is required', 'error') : setNewPartFor(i))}
                      onRemove={items.length > 1 ? () => setItems(items.filter((_, n) => n !== i)) : undefined}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Field label="Notes" span>
            <input
              className="input"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Optional purchase notes"
            />
          </Field>

          <div className="bg-surface-2 rounded-xl p-3 flex flex-wrap gap-6 text-sm">
            <div>
              <span className="text-gray-400">Items cost:</span>{' '}
              <span className="font-mono text-gray-100">₹{itemsCost.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-gray-400">Misc cost:</span>{' '}
              <span className="font-mono text-gray-100">₹{(+miscCost || 0).toLocaleString()}</span>
            </div>
            <div className="font-bold">
              <span className="text-amber">Total:</span>{' '}
              <span className="font-mono text-amber">₹{totalCost.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-gray-400">Items:</span>{' '}
              <span className="font-mono text-gray-100">{items.filter(i => i.partId).length}</span>
            </div>
          </div>
        </div>
        <FormActions>
          <button className="btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={submit} disabled={save.isPending}>
            {save.isPending ? <Spinner size="sm" /> : 'Save Bulk Purchase'}
          </button>
        </FormActions>
      </Modal>

      {newPartFor !== null && (
        <NewPartModal
          branch={branch || undefined}
          onCreated={part => change(newPartFor, { partId: part._id, label: `${part.partNumber} — ${part.partName}` })}
          onClose={() => setNewPartFor(null)}
        />
      )}
    </>
  )
}
