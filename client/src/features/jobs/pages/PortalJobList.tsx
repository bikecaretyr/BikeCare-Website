import { useEffect, useState, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAccess } from '@/features/auth'
import { PartsPicker } from '@/features/inventory'
import { Spinner, StatusBadge, Empty, Modal, Field, toast } from '@/shared/ui'
import type { JobCard, SpareItem } from '@/shared/types'
import { fmtDate } from '@/shared/utils/format'
import { addJobSpares, listJobs, updateJob, type JobInput } from '../api'

export function PortalJobList() {
  const [allJobs, setAllJobs] = useState<JobCard[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusF, setStatus] = useState('')
  const [selected, setSel] = useState<JobCard | null>(null)
  const [payMode, setPayMode] = useState('Cash')
  const [workDone, setWD] = useState('')
  const [submitting, setSub] = useState(false)
  const { isEmployee } = useAccess()
  const queryClient = useQueryClient()

  /* Spares to add */
  const [spares, setSpares] = useState<SpareItem[]>([])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setAllJobs((await listJobs({ limit: 200 })).rows)
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Failed', 'error')
    } finally {
      setLoading(false)
    }
  }, [])
  useEffect(() => {
    load()
  }, [load])

  const filtered = allJobs.filter(j => {
    if (
      search &&
      !`${j.vehicleNumber} ${j.customerName || ''} ${j.mechanic} ${j.jobNo}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
      return false
    if (statusF && j.status !== statusF) return false
    return true
  })

  function openJob(j: JobCard) {
    setSel(j)
    setWD(j.workDone || '')
    setPayMode('Cash')
    setSpares([])
  }

  async function submitEdit() {
    if (!selected) return
    if (selected.status === 'In Progress' && !workDone.trim()) {
      toast('Work done is required before marking Ready', 'error')
      return
    }
    setSub(true)
    try {
      const body: JobInput & { paymentStatus?: string } = {}
      if (selected.status === 'Received') {
        body.status = 'In Progress'
      } else if (selected.status === 'In Progress') {
        body.status = 'Ready'
        body.workDone = workDone
      } else if (selected.status === 'Ready') {
        if (isEmployee) {
          toast('Employees cannot move a job to Delivered.', 'error')
          setSub(false)
          return
        }
        body.status = 'Delivered'
        body.paymentMode = payMode
        body.paymentStatus = 'Paid'
        body.actualDelivery = new Date().toISOString()
      }
      const d = await updateJob(selected._id, body)
      toast(d.message || 'Status updated', 'success')
      setSel(null)
      load()
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Failed', 'error')
    } finally {
      setSub(false)
    }
  }

  async function addPartsToJob() {
    if (!selected) return
    if (spares.length === 0) {
      toast('Select parts to add before saving', 'error')
      return
    }
    try {
      const d = await addJobSpares(selected._id, spares)
      toast('Parts added to job', 'success')
      setSel(d.job)
      setSpares([])
      queryClient.invalidateQueries({ queryKey: ['parts'] })
      load()
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Failed to add parts', 'error')
    }
  }

  return (
    <div className="space-y-3">
      <div className="page-title">📋 Job List</div>
      <div className="card p-3 space-y-2">
        <input
          className="input"
          placeholder="Search vehicle, customer, job no..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="flex gap-2">
          <select className="input" value={statusF} onChange={e => setStatus(e.target.value)}>
            <option value="">All Status</option>
            {['Received', 'In Progress', 'Ready', 'Delivered', 'Cancelled'].map(s => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button className="btn-outline px-3 text-xs shrink-0" onClick={load}>
            ↺
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : filtered.length === 0 ? (
        <Empty icon="📋" text="No job cards found" />
      ) : (
        <div className="space-y-2">
          {filtered.map(j => (
            <button
              key={j._id}
              onClick={() => openJob(j)}
              className="w-full card p-4 text-left hover:border-amber/40 transition-colors"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="font-heading text-base font-bold text-amber">{j.vehicleNumber}</span>
                <StatusBadge status={j.status} />
              </div>
              <div className="text-xs text-gray-400">
                {j.jobNo} · {j.brand} · {j.mechanic} · {fmtDate(j.serviceInDate)}
              </div>
              {/* Show spares summary if any */}
              {Array.isArray(j.sparesUsed) && j.sparesUsed.length > 0 && (
                <div className="text-xs text-gray-500 mt-1">
                  Parts: {(j.sparesUsed as SpareItem[]).map(s => `${s.partName} ×${s.qty}`).join(', ')}
                </div>
              )}
              <div className="flex justify-between mt-2 pt-2 border-t border-border">
                <span className="font-heading text-sm font-bold text-green-400">
                  ₹{j.totalAmount?.toLocaleString()}
                </span>
                <span className="text-xs text-gray-500">{j.paymentMode}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSel(null)} title={selected?.jobNo || 'Job'} wide>
        {selected && (
          <div className="space-y-4">
            {/* Summary */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Vehicle', selected.vehicleNumber],
                ['Brand', `${selected.brand} ${selected.model || ''}`],
                ['Customer', selected.customerName || '—'],
                ['Phone', selected.customerPhone || '—'],
                ['Mechanic', selected.mechanic],
                ['Service', selected.serviceMode],
                ['Date', fmtDate(selected.serviceInDate)],
                ['Status', selected.status],
              ].map(([l, v]) => (
                <div key={l}>
                  <div className="text-xs text-gray-500 uppercase tracking-wide mb-0.5">{l}</div>
                  <div className="font-medium">{v}</div>
                </div>
              ))}
            </div>

            {selected.complaint && (
              <div className="bg-surface-2 rounded-lg p-3 text-xs text-gray-300">
                <span className="text-gray-500">Complaint: </span>
                {selected.complaint}
              </div>
            )}

            {/* Show existing spares that were already added via full form */}
            {Array.isArray(selected.sparesUsed) && selected.sparesUsed.length > 0 && (
              <div className="bg-surface-2 rounded-lg p-3 space-y-1">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Parts Used</div>
                {(selected.sparesUsed as SpareItem[]).map((s, i) => (
                  <div key={i} className="flex justify-between text-xs">
                    <span className="text-gray-200">
                      {s.partName} <span className="text-gray-500">({s.vendorName})</span>
                    </span>
                    <span className="text-green-400 font-semibold">
                      ×{s.qty} · ₹{s.sellingPrice * s.qty}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {selected.status !== 'Delivered' && selected.status !== 'Cancelled' && (
              <div className="space-y-3">
                <div className="bg-surface-2 rounded-lg p-3 space-y-3">
                  <div className="text-sm font-semibold text-gray-100">Add Parts to Job</div>
                  <p className="text-xs text-gray-400">
                    Search branch stock and add selected vendor batches to this job.
                  </p>

                  <PartsPicker
                    branchId={typeof selected.branch === 'string' ? selected.branch : selected.branch?._id}
                    lines={spares}
                    onChange={setSpares}
                  />
                  <div className="flex justify-end">
                    <button className="btn-primary px-4 py-2" onClick={addPartsToJob} disabled={spares.length === 0}>
                      Add parts to job
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="border-t border-border pt-4 space-y-3">
              {selected.status === 'Received' && (
                <p className="text-xs text-gray-400">
                  Changing to <strong>In Progress</strong> — confirm by tapping the button below.
                </p>
              )}

              {selected.status === 'In Progress' && (
                <>
                  <p className="text-xs text-gray-400">
                    Changing to <strong>Ready</strong> — describe all work completed:
                  </p>
                  <Field label="Work Done *">
                    <textarea
                      className="input resize-none"
                      rows={3}
                      placeholder="Describe all work done..."
                      value={workDone}
                      onChange={e => setWD(e.target.value)}
                    />
                  </Field>
                  <p className="text-xs text-gray-600">💡 Parts/spares can be assigned directly from this job view.</p>
                </>
              )}

              {selected.status === 'Ready' && !isEmployee && (
                <>
                  <p className="text-xs text-gray-400">Customer collecting — select payment mode:</p>
                  <Field label="Payment Mode *">
                    <select className="input" value={payMode} onChange={e => setPayMode(e.target.value)}>
                      <option value="Cash">Cash</option>
                      <option value="UPI">UPI</option>
                      <option value="Card">Card</option>
                    </select>
                  </Field>
                </>
              )}
              {selected.status === 'Ready' && isEmployee && (
                <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-3 text-xs text-amber-100">
                  Employees can move jobs only up to <strong>Ready</strong>. Delivery must be completed by
                  manager/admin.
                </div>
              )}

              {selected.status !== 'Delivered' && selected.status !== 'Cancelled' && (
                <div className="flex gap-2 justify-end pt-1">
                  <button className="btn-outline" onClick={() => setSel(null)}>
                    Cancel
                  </button>
                  <button
                    className="btn-primary"
                    onClick={submitEdit}
                    disabled={submitting || (isEmployee && selected.status === 'Ready')}
                  >
                    {submitting ? (
                      <Spinner size="sm" />
                    ) : selected.status === 'Received' ? (
                      'Mark In Progress →'
                    ) : selected.status === 'In Progress' ? (
                      'Mark Ready →'
                    ) : selected.status === 'Ready' ? (
                      isEmployee ? (
                        'Delivery restricted'
                      ) : (
                        'Mark Delivered →'
                      )
                    ) : (
                      'Submit'
                    )}
                  </button>
                </div>
              )}

              {(selected.status === 'Delivered' || selected.status === 'Cancelled') && (
                <p className="text-xs text-gray-500 text-center">This job is {selected.status.toLowerCase()}.</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
