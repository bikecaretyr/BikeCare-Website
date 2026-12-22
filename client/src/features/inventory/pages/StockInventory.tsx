import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAccess } from '@/features/auth'
import { useBranches } from '@/features/branches'
import { PurchasesTab, RecordPurchaseModal, usePurchases } from '@/features/purchases'
import { VendorsTab, useVendors } from '@/features/vendors'
import { useConfirm } from '@/shared/hooks/useConfirm'
import { useForm } from '@/shared/hooks/useForm'
import { QueryState, Spinner, Table, Tr, Td, Modal, FormGrid, Field, FormActions, toast } from '@/shared/ui'
import type { Branch, Part, VendorBatch } from '@/shared/types'
import { fmtDate } from '@/shared/utils/format'
import { createPart, deactivateBatch, getPart, removePart, updatePart } from '../api'
import { useParts } from '../queries'

type Tab = 'parts' | 'vendors' | 'purchases'

type PartForm = { partNumber: string; partName: string; brand: string; branch?: string; minStock: string }

export function StockInventory() {
  const { isGlobal } = useAccess()
  const [tab, setTab] = useState<Tab>('parts')
  const [search, setSearch] = useState('')
  const [lowFilter, setLowFilter] = useState('')
  const [partModal, setPartModal] = useState<Part | 'new' | null>(null)
  const [purchaseModal, setPurchaseModal] = useState<Part | null>(null)
  const [batchDetail, setBatchDetail] = useState<Part | null>(null)
  const [saving, setSaving] = useState(false)

  const { confirm, ConfirmDialog } = useConfirm()
  const queryClient = useQueryClient()

  const { data: branches = [] } = useBranches()
  const partsQuery = useParts({ lowStock: !!lowFilter, limit: 100 })
  const { data: vendors = [] } = useVendors()
  const { data: purchases } = usePurchases({ limit: 100 })

  const {
    form: partForm,
    setForm: setPartForm,
    set: setPartField,
    reset: resetPartForm,
  } = useForm<PartForm>({ partNumber: '', partName: '', brand: '', branch: '', minStock: '5' })

  const partList = partsQuery.data?.rows ?? []
  const loadParts = () => queryClient.invalidateQueries({ queryKey: ['parts'] })

  const savePart = async () => {
    if (!partForm.partNumber || !partForm.partName || (isGlobal && !partForm.branch)) {
      toast('Part number, name and branch are required', 'error')
      return
    }
    setSaving(true)
    try {
      const body: Record<string, unknown> = {
        partNumber: partForm.partNumber.toUpperCase().trim(),
        partName: partForm.partName,
        brand: partForm.brand,
        minStock: +partForm.minStock || 5,
      }
      if (isGlobal) body.branch = partForm.branch
      if (partModal && partModal !== 'new') {
        await updatePart(partModal._id, body)
        toast('Part updated', 'success')
      } else {
        await createPart(body)
        toast('Part created — now add stock via Record Purchase', 'success')
      }
      setPartModal(null)
      resetPartForm()
      await loadParts()
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  const confirmDeletePart = async (part: Part) => {
    const confirmed = await confirm({
      title: 'Remove part?',
      message: `Remove "${part.partName}" from inventory? This will soft-delete it and it won't appear in the spares picker.`,
      danger: true,
    })
    if (!confirmed) return
    setSaving(true)
    try {
      await removePart(part._id)
      toast('Part removed', 'success')
      await loadParts()
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  const confirmDeactivateBatch = async (part: Part, batch: VendorBatch) => {
    const confirmed = await confirm({
      title: 'Deactivate batch?',
      message: `Deactivate the batch from "${batch.vendorName}"? The remaining stock of ${batch.stock} will no longer count toward total stock.`,
      danger: true,
    })
    if (!confirmed) return
    setSaving(true)
    try {
      await deactivateBatch(part._id, batch._id)
      toast('Batch deactivated', 'success')
      await loadParts()
      setBatchDetail(await getPart(part._id))
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  const filteredParts = partList.filter(part =>
    `${part.partNumber} ${part.partName} ${part.brand || ''}`.toLowerCase().includes(search.toLowerCase())
  )

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'parts', label: '📦 Parts', count: partList.length },
    ...(isGlobal ? [{ key: 'vendors' as Tab, label: '🏭 Vendors', count: vendors.length }] : []),
    { key: 'purchases' as Tab, label: '📥 Purchases', count: purchases?.total || undefined },
  ]

  return (
    <div className="space-y-4 max-w-7xl">
      <div className="flex items-center justify-between">
        <h1 className="page-title mb-0">Inventory</h1>
        <div className="flex gap-2">
          {tab === 'parts' && (
            <button
              className="btn-primary text-xs"
              onClick={() => {
                setPartForm({ partNumber: '', partName: '', brand: '', branch: branches[0]?._id || '', minStock: '5' })
                setPartModal('new')
              }}
            >
              + New Part
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-1 border-b border-border">
        {tabs.map(tabItem => (
          <button
            key={tabItem.key}
            onClick={() => setTab(tabItem.key)}
            className={`px-4 py-2.5 text-xs font-semibold transition-colors border-b-2 -mb-px ${tab === tabItem.key ? 'border-amber text-amber' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
          >
            {tabItem.label}
            {tabItem.count !== undefined && (
              <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full bg-surface-2">{tabItem.count}</span>
            )}
          </button>
        ))}
      </div>

      {tab === 'parts' && (
        <>
          <div className="flex flex-wrap gap-2">
            <input
              className="input flex-1 min-w-40 text-xs"
              placeholder="Search parts..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <select className="input w-auto text-xs" value={lowFilter} onChange={e => setLowFilter(e.target.value)}>
              <option value="">All stock</option>
              <option value="true">Low stock only</option>
            </select>
          </div>
          <div className="card">
            <QueryState isLoading={partsQuery.isLoading} error={partsQuery.error} onRetry={partsQuery.refetch}>
              <Table
                headers={[
                  'Part No / Name',
                  'Brand',
                  ...(isGlobal ? ['Branch'] : []),
                  'Total Stock',
                  'Vendors',
                  'Min',
                  'Actions',
                ]}
                empty={filteredParts.length === 0}
              >
                {filteredParts.map(part => (
                  <Tr key={part._id}>
                    <Td>
                      <div className="font-heading font-bold text-amber text-sm">{part.partNumber}</div>
                      <div className="text-xs text-gray-300">{part.partName}</div>
                    </Td>
                    <Td className="text-gray-400 text-xs">{part.brand || '—'}</Td>
                    {isGlobal && <Td className="text-xs text-gray-400">{(part.branch as Branch)?.name || '—'}</Td>}
                    <Td>
                      <span className={part.totalStock <= part.minStock ? 'text-red-400 font-bold' : 'text-gray-100'}>
                        {part.totalStock}
                        {part.totalStock <= part.minStock && (
                          <span className="ml-1 badge bg-red-500/10 text-red-400 text-[10px]">LOW</span>
                        )}
                      </span>
                    </Td>
                    <Td>
                      <div className="flex flex-wrap gap-1">
                        {part.vendorBatches
                          .filter(batch => batch.isActive && batch.stock > 0)
                          .map(batch => (
                            <span key={batch._id} className="badge bg-blue-500/10 text-blue-300 text-[10px]">
                              {batch.vendorName} · {batch.stock} · ₹{batch.sellingPrice}
                            </span>
                          ))}
                        {part.vendorBatches.filter(batch => batch.isActive && batch.stock > 0).length === 0 && (
                          <span className="text-xs text-gray-600">No active stock</span>
                        )}
                      </div>
                    </Td>
                    <Td className="text-gray-400">{part.minStock}</Td>
                    <Td>
                      <div className="flex gap-1.5 flex-wrap">
                        <button
                          className="btn-primary px-2 py-1 text-[10px]"
                          onClick={() => {
                            setPurchaseModal(part)
                          }}
                        >
                          + Stock
                        </button>
                        <button className="btn-outline px-2 py-1 text-[10px]" onClick={() => setBatchDetail(part)}>
                          Batches
                        </button>
                        <button
                          className="btn-outline px-2 py-1 text-[10px]"
                          onClick={() => {
                            setPartForm({
                              partNumber: part.partNumber,
                              partName: part.partName,
                              brand: part.brand || '',
                              branch: typeof part.branch === 'object' ? (part.branch as Branch)._id : '',
                              minStock: String(part.minStock),
                            })
                            setPartModal(part)
                          }}
                        >
                          Edit
                        </button>
                        <button className="btn-danger px-2 py-1 text-[10px]" onClick={() => confirmDeletePart(part)}>
                          Del
                        </button>
                      </div>
                    </Td>
                  </Tr>
                ))}
              </Table>
            </QueryState>
          </div>
        </>
      )}

      {tab === 'vendors' && isGlobal && <VendorsTab />}

      {tab === 'purchases' && <PurchasesTab />}

      <Modal
        open={!!partModal}
        onClose={() => setPartModal(null)}
        title={partModal === 'new' ? 'Add Part' : 'Edit Part'}
      >
        <FormGrid>
          <Field label="Part Number" required>
            <input
              className="input uppercase"
              value={partForm.partNumber}
              onChange={e => setPartField('partNumber', e.target.value.toUpperCase())}
            />
          </Field>
          <Field label="Part Name" required>
            <input
              className="input"
              value={partForm.partName}
              onChange={e => setPartField('partName', e.target.value)}
            />
          </Field>
          <Field label="Brand">
            <input className="input" value={partForm.brand} onChange={e => setPartField('brand', e.target.value)} />
          </Field>
          {isGlobal && (
            <Field label="Branch">
              <select
                className="input"
                value={partForm.branch ?? ''}
                onChange={e => setPartField('branch', e.target.value)}
              >
                <option value="">Select branch</option>
                {branches.map(branch => (
                  <option key={branch._id} value={branch._id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label="Min Stock">
            <input
              className="input"
              type="number"
              value={partForm.minStock}
              onChange={e => setPartField('minStock', e.target.value)}
            />
          </Field>
        </FormGrid>
        <FormActions>
          <button className="btn-outline" onClick={() => setPartModal(null)}>
            Cancel
          </button>
          <button className="btn-primary" onClick={savePart} disabled={saving}>
            {saving ? <Spinner size="sm" /> : 'Save'}
          </button>
        </FormActions>
      </Modal>

      {purchaseModal && <RecordPurchaseModal part={purchaseModal} onClose={() => setPurchaseModal(null)} />}

      {batchDetail && (
        <Modal
          open={!!batchDetail}
          onClose={() => setBatchDetail(null)}
          title={`Batches — ${batchDetail.partNumber}`}
          wide
        >
          <div className="space-y-3">
            {batchDetail.vendorBatches.map(batch => (
              <div key={batch._id} className="border border-border rounded-xl p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-amber">{batch.vendorName}</div>
                    <div className="text-xs text-gray-400">
                      Stock: {batch.stock} · ₹{batch.sellingPrice}
                    </div>
                  </div>
                  <button
                    className="btn-danger px-2 py-1 text-[10px]"
                    onClick={() => confirmDeactivateBatch(batchDetail, batch)}
                  >
                    Deactivate
                  </button>
                </div>
                <div className="text-xs text-gray-500 mt-2">Purchased at {fmtDate(batch.purchasedAt)}</div>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {ConfirmDialog}
    </div>
  )
}
