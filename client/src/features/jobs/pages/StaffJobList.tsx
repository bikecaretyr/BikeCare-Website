import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAccess } from '@/features/auth'
import { CollectPaymentModal, JobBill } from '@/features/billing'
import { useBranches } from '@/features/branches'
import { PartsPicker } from '@/features/inventory'
import { useSave } from '@/shared/api/useSave'
import { useData } from '@/shared/hooks/useData'
import { useForm } from '@/shared/hooks/useForm'
import { Spinner, StatusBadge, Table, Tr, Td, Modal, FormGrid, Field, FormActions, toast } from '@/shared/ui'
import type { Branch, JobCard, PaymentInput, SpareItem } from '@/shared/types'
import { fmtDate, fmtMoney } from '@/shared/utils/format'
import { itemsTotal } from '@/shared/utils/money'
import { createJob, listJobs, payJob, updateJob, type JobInput } from '../api'
import { JobSheet } from '../components/JobSheet'

type JobForm = {
  vehicleNumber: string
  brand: string
  model: string
  customerName: string
  customerPhone: string
  kmReading: string
  serviceInDate: string
  expectedDelivery: string
  branch?: string
  serviceMode: string
  mechanic: string
  complaint: string
  engineOil: string
  workDone: string
  labourCharge: string
  waterWash: string
  discount: string
  paymentMode: string
  status: string
  paymentStatus: 'Paid' | 'Pending' | 'Partial'
  paidAmount: string
}

const BRANDS = ['Hero', 'Honda', 'Bajaj', 'TVS', 'Yamaha', 'Suzuki', 'Royal Enfield', 'KTM', 'Ather', 'Other']
const MODES = [
  'General Service',
  'Engine Repair',
  'Tyre Change',
  'Electrical Work',
  'Body Work',
  'Full Service',
  'Other',
]
const STATUSES = ['Received', 'In Progress', 'Ready', 'Delivered', 'Cancelled']

const emptyForm: JobForm = {
  vehicleNumber: '',
  brand: '',
  model: '',
  customerName: '',
  customerPhone: '',
  kmReading: '',
  serviceInDate: new Date().toISOString().split('T')[0],
  expectedDelivery: '',
  serviceMode: 'General Service',
  mechanic: '',
  complaint: '',
  engineOil: '',
  workDone: '',
  labourCharge: '0',
  waterWash: '0',
  discount: '0',
  paymentMode: 'Cash',
  paymentStatus: 'Paid',
  paidAmount: '0',
  status: 'Received',
}

export function StaffJobList() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [paymentFilter, setPaymentFilter] = useState('')
  const [modal, setModal] = useState<JobCard | 'new' | null>(null)
  const [spares, setSpares] = useState<SpareItem[]>([])
  const [invoiceJob, setInvoiceJob] = useState<JobCard | null>(null)
  const [intakeJob, setIntakeJob] = useState<JobCard | null>(null)
  const [paymentJob, setPaymentJob] = useState<JobCard | null>(null)
  const canAddSpares = modal !== 'new'
  const { form, setForm, set, reset, saving, setSaving } = useForm<JobForm>(emptyForm)
  const { isGlobal, branchId: userBranchId } = useAccess()
  const { data: branchList } = useBranches()
  const queryClient = useQueryClient()

  const {
    data: allJobs,
    loading: jobsLoading,
    error: jobsError,
    reload,
  } = useData(async () => (await listJobs({ limit: 300 })).rows, [])

  // A job change can move stock and money, which other screens read from the cache
  const reloadJobs = async () => {
    for (const key of ['jobs', 'parts', 'credits', 'reports']) queryClient.invalidateQueries({ queryKey: [key] })
    await reload()
  }

  const collect = useSave({
    mutationFn: (payment: PaymentInput) => payJob(paymentJob!._id, payment),
    success: 'Payment updated',
    onSuccess: () => {
      setPaymentJob(null)
      reloadJobs()
    },
  })

  useEffect(() => {
    if (form.paymentMode !== 'Credit') {
      set('paidAmount', '0')
    }
  }, [form.paymentMode])

  const filteredJobs = (allJobs ?? []).filter(job => {
    if (
      search &&
      !`${job.vehicleNumber} ${job.customerName ?? ''} ${job.mechanic} ${job.jobNo}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
      return false
    if (statusFilter && job.status !== statusFilter) return false
    if (paymentFilter && job.paymentMode !== paymentFilter) return false
    return true
  })

  const openNew = () => {
    setForm({ ...emptyForm, branch: isGlobal ? (userBranchId ?? '') : (userBranchId ?? undefined) })
    setSpares([])
    setModal('new')
  }

  const openEdit = (job: JobCard) => {
    setForm({
      vehicleNumber: job.vehicleNumber,
      brand: job.brand,
      model: job.model || '',
      customerName: job.customerName || '',
      customerPhone: job.customerPhone || '',
      kmReading: String(job.kmReading ?? ''),
      serviceInDate: job.serviceInDate.split('T')[0],
      expectedDelivery: job.expectedDelivery?.split('T')[0] ?? '',
      branch: isGlobal
        ? typeof job.branch === 'object'
          ? (job.branch as Branch)._id
          : ((job.branch as string) ?? '')
        : undefined,
      serviceMode: job.serviceMode,
      mechanic: job.mechanic,
      complaint: job.complaint || '',
      engineOil: job.engineOil || '',
      workDone: job.workDone || '',
      labourCharge: String(job.labourCharge),
      waterWash: String(job.waterWash),
      discount: String(job.discount),
      paymentMode: job.paymentMode,
      paymentStatus: job.paymentStatus || 'Pending',
      paidAmount: String(job.paidAmount ?? 0),
      status: job.status,
    })
    setSpares(Array.isArray(job.sparesUsed) ? job.sparesUsed : [])
    setModal(job)
  }

  const save = async () => {
    if (!form.vehicleNumber || !form.brand || !form.mechanic) {
      toast('Vehicle, brand and mechanic required', 'error')
      return
    }
    if (isGlobal && !form.branch) {
      toast('Branch is required', 'error')
      return
    }
    setSaving(true)
    try {
      const { paymentStatus, paidAmount: _paidAmount, branch: _branch, ...cleanForm } = form

      const body: JobInput = {
        ...cleanForm,
        branch: isGlobal ? form.branch : (userBranchId ?? undefined),
        kmReading: form.kmReading ? +form.kmReading : undefined,
        labourCharge: +form.labourCharge || 0,
        waterWash: +form.waterWash || 0,
        discount: +form.discount || 0,
        expectedDelivery: form.expectedDelivery || undefined,
        sparesUsed: spares,
      }
      if (modal && modal !== 'new') {
        await updateJob(modal._id, body)

        toast('Job updated', 'success')
      } else {
        const result = await createJob(body)
        toast(`Created: ${result.job.jobNo}`, 'success')
        setIntakeJob(result.job)
      }
      setModal(null)
      reset()
      setSpares([])
      await reloadJobs()
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  const quickStatus = (job: JobCard) => {
    const nextStatus = job.status === 'Received' ? 'In Progress' : job.status === 'In Progress' ? 'Ready' : 'Delivered'
    openEdit(job)
    setForm(prev => ({ ...prev, status: nextStatus }))
  }

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="page-title mb-0">Jobs</h1>
        <button className="btn-primary" onClick={openNew}>
          + New Job
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          className="input flex-1 min-w-[220px] text-xs"
          placeholder="Search jobs..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="input w-auto text-xs" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.map(status => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select className="input w-auto text-xs" value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)}>
          <option value="">All Payment</option>
          <option value="Cash">Cash</option>
          <option value="UPI">UPI</option>
          <option value="Card">Card</option>
          <option value="Credit">Credit</option>
        </select>
      </div>

      {jobsError && (
        <p role="alert" className="text-sm text-red-400">
          {jobsError}
        </p>
      )}

      <div className="card">
        {jobsLoading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : (
          <Table
            headers={['Job No', 'Vehicle', 'Customer', 'Mechanic', 'Date', 'Status', 'Payment', 'Total', 'Actions']}
            empty={filteredJobs.length === 0}
          >
            {filteredJobs.map(job => (
              <Tr key={job._id}>
                <Td className="font-semibold text-sm">{job.jobNo}</Td>
                <Td>{job.vehicleNumber}</Td>
                <Td>{job.customerName || '—'}</Td>
                <Td>{job.mechanic}</Td>
                <Td>{fmtDate(job.serviceInDate)}</Td>
                <Td>
                  <StatusBadge status={job.status} />
                </Td>
                <Td>
                  <div className="space-y-1">
                    <StatusBadge status={job.paymentMode} />
                    <StatusBadge status={job.paymentStatus} />
                  </div>
                </Td>
                <Td>{fmtMoney(job.totalAmount ?? 0)}</Td>
                <Td>
                  <div className="flex flex-wrap gap-1">
                    <button className="btn-outline px-2 py-1 text-xs" onClick={() => openEdit(job)}>
                      Edit
                    </button>

                    <button className="btn-outline px-2 py-1 text-xs" onClick={() => setIntakeJob(job)}>
                      📄 Job Sheet
                    </button>

                    {(job.status === 'Ready' || job.status === 'Delivered') && (
                      <button className="btn-outline px-2 py-1 text-xs" onClick={() => setInvoiceJob(job)}>
                        🖨 Bill
                      </button>
                    )}

                    {job.status !== 'Delivered' && job.status !== 'Cancelled' && (
                      <button className="btn-primary px-2 py-1 text-xs" onClick={() => quickStatus(job)}>
                        {job.status === 'Received'
                          ? '→ Progress'
                          : job.status === 'In Progress'
                            ? '→ Ready'
                            : '→ Deliver'}
                      </button>
                    )}
                    {job.status !== 'Cancelled' && job.paymentStatus !== 'Paid' && (
                      <button className="btn-success px-2 py-1 text-xs" onClick={() => setPaymentJob(job)}>
                        💰 Payment
                      </button>
                    )}
                  </div>
                </Td>
              </Tr>
            ))}
          </Table>
        )}
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'new' ? 'New Job' : 'Edit Job'} wide>
        <div className="space-y-4">
          <FormGrid>
            <Field label="Vehicle No" required>
              <input
                className="input uppercase"
                value={form.vehicleNumber}
                onChange={e => set('vehicleNumber', e.target.value.toUpperCase())}
              />
            </Field>
            <Field label="Brand" required>
              <select className="input" value={form.brand} onChange={e => set('brand', e.target.value)}>
                <option value="">Select</option>
                {BRANDS.map(brand => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Customer Name">
              <input className="input" value={form.customerName} onChange={e => set('customerName', e.target.value)} />
            </Field>
            <Field label="Customer Phone">
              <input
                className="input"
                maxLength={10}
                value={form.customerPhone}
                onChange={e => set('customerPhone', e.target.value)}
              />
            </Field>
            <Field label="Model">
              <input className="input" value={form.model} onChange={e => set('model', e.target.value)} />
            </Field>
            <Field label="KM Reading">
              <input
                className="input"
                type="number"
                value={form.kmReading}
                onChange={e => set('kmReading', e.target.value)}
              />
            </Field>
            {isGlobal && (
              <Field label="Branch" required>
                <select className="input" value={form.branch ?? ''} onChange={e => set('branch', e.target.value)}>
                  <option value="">Select</option>
                  {branchList?.map(branch => (
                    <option key={branch._id} value={branch._id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            <Field label="Mechanic" required>
              <input className="input" value={form.mechanic} onChange={e => set('mechanic', e.target.value)} />
            </Field>
            <Field label="Service Date">
              <input
                className="input"
                type="date"
                value={form.serviceInDate}
                onChange={e => set('serviceInDate', e.target.value)}
              />
            </Field>
            <Field label="Expected Delivery">
              <input
                className="input"
                type="date"
                value={form.expectedDelivery}
                onChange={e => set('expectedDelivery', e.target.value)}
              />
            </Field>
            <Field label="Service Mode">
              <select className="input" value={form.serviceMode} onChange={e => set('serviceMode', e.target.value)}>
                {MODES.map(mode => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Status">
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUSES.map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Complaint" span>
              <textarea
                className="input resize-none"
                rows={2}
                value={form.complaint}
                onChange={e => set('complaint', e.target.value)}
              />
            </Field>
            <Field label="Engine Oil">
              <input className="input" value={form.engineOil} onChange={e => set('engineOil', e.target.value)} />
            </Field>
            <Field label="Work Done" span>
              <textarea
                className="input resize-none"
                rows={2}
                value={form.workDone}
                onChange={e => set('workDone', e.target.value)}
              />
            </Field>
            <Field label="Labour Charge (₹)">
              <input
                className="input"
                type="number"
                value={form.labourCharge}
                onChange={e => set('labourCharge', e.target.value)}
              />
            </Field>
            <Field label="Water Wash (₹)">
              <input
                className="input"
                type="number"
                value={form.waterWash}
                onChange={e => set('waterWash', e.target.value)}
              />
            </Field>
            <Field label="Discount (₹)">
              <input
                className="input"
                type="number"
                value={form.discount}
                onChange={e => set('discount', e.target.value)}
              />
            </Field>
            <Field label="Total (₹)">
              <div className="input bg-[#090b10] text-amber font-heading text-lg font-bold cursor-default">
                ₹
                {(
                  (+form.labourCharge || 0) +
                  (+form.waterWash || 0) +
                  itemsTotal(spares) -
                  (+form.discount || 0)
                ).toLocaleString()}
              </div>
            </Field>
            <Field label="Payment Mode">
              <select className="input" value={form.paymentMode} onChange={e => set('paymentMode', e.target.value)}>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Credit">Credit</option>
              </select>
            </Field>
            {form.paymentMode === 'Credit' && (
              <>
                <Field label="Paid Amount (₹)">
                  <input
                    className="input"
                    type="number"
                    min="0"
                    value={form.paidAmount}
                    onChange={e => set('paidAmount', e.target.value)}
                  />
                </Field>

                <Field label="Balance (₹)">
                  <div className="input bg-[#090b10] text-red-400 font-bold cursor-default">
                    ₹
                    {Math.max(
                      0,
                      (+form.labourCharge || 0) +
                        (+form.waterWash || 0) +
                        itemsTotal(spares) -
                        (+form.discount || 0) -
                        (+form.paidAmount || 0)
                    ).toLocaleString()}
                  </div>
                </Field>
              </>
            )}
          </FormGrid>

          <div className="border border-border rounded-xl overflow-hidden">
            <div className="bg-surface-2 px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-100">
                Parts / Spares Used
                {spares.length > 0 && (
                  <span className="ml-2 text-xs text-amber font-bold">
                    {spares.reduce((sum, item) => sum + item.qty, 0)} items · ₹{itemsTotal(spares).toLocaleString()}
                  </span>
                )}
              </span>
            </div>
            <div className="p-4">
              {canAddSpares ? (
                <PartsPicker branchId={isGlobal ? form.branch : userBranchId} lines={spares} onChange={setSpares} />
              ) : (
                <div className="rounded-xl border border-dashed border-gray-500 bg-gray-950/30 p-4 text-sm text-gray-300">
                  Parts cannot be selected while creating a new job card. Add them later once the job is moved to{' '}
                  <strong>In Progress</strong>.
                </div>
              )}
            </div>
          </div>

          <FormActions>
            <button className="btn-outline" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button className="btn-primary" onClick={save} disabled={saving}>
              {saving ? <Spinner size="sm" /> : '💾 Save'}
            </button>
          </FormActions>
        </div>
      </Modal>

      {invoiceJob && (
        <JobBill
          jobId={invoiceJob._id}
          onClose={() => {
            setInvoiceJob(null)
            reloadJobs()
          }}
        />
      )}

      {paymentJob && (
        <CollectPaymentModal
          title={`Collect Payment — ${paymentJob.jobNo}`}
          total={paymentJob.totalAmount}
          paid={paymentJob.paidAmount}
          balance={paymentJob.balanceAmount}
          onCollect={collect.mutateAsync}
          onClose={() => setPaymentJob(null)}
        />
      )}

      {intakeJob && <JobSheet job={intakeJob} onClose={() => setIntakeJob(null)} />}
    </div>
  )
}
