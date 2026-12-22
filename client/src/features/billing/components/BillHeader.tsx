import { BUSINESS } from '@/shared/constants'
import { billDate } from '../bills/format'
import type { Bill } from '../bills/types'

function Seller({ branch, gstin }: Pick<Bill, 'branch' | 'gstin'>) {
  const address = [branch?.address?.street, branch?.address?.city, branch?.address?.state, branch?.address?.pincode]
    .filter(Boolean)
    .join(', ')

  return (
    <div>
      <div className="text-xl font-bold">{BUSINESS.name}</div>
      {branch && <div className="font-semibold">{branch.name}</div>}
      {address && <div>{address}</div>}
      <div>{[branch?.phone && `Phone: ${branch.phone}`, branch?.email].filter(Boolean).join(' · ')}</div>
      {gstin && <div className="mt-1 font-bold">GSTIN: {gstin}</div>}
    </div>
  )
}

function Parties({ billTo, vehicle }: Pick<Bill, 'billTo' | 'vehicle'>) {
  return (
    <div className="grid grid-cols-2 gap-4 border-b border-gray-400 py-2">
      <div>
        <div className="font-semibold uppercase text-gray-600">Bill to</div>
        <div className="font-semibold">{billTo.name}</div>
        {billTo.phone && <div>{billTo.phone}</div>}
        {billTo.gstin && <div>GSTIN: {billTo.gstin}</div>}
      </div>
      {vehicle && (
        <div>
          <div className="font-semibold uppercase text-gray-600">Vehicle</div>
          <div className="font-semibold">{vehicle.name}</div>
          {vehicle.details.map(detail => (
            <div key={detail}>{detail}</div>
          ))}
        </div>
      )}
    </div>
  )
}

export function BillHeader({ bill }: { bill: Bill }) {
  const { complaint, workDone } = bill.work ?? {}

  return (
    <>
      <div className="flex items-start justify-between gap-4 border-b-2 border-black pb-3">
        <Seller branch={bill.branch} gstin={bill.gstin} />
        <div className="text-right">
          <div className="text-base font-bold uppercase">{bill.title}</div>
          <div>
            <b>No:</b> {bill.number}
          </div>
          <div>
            <b>Date:</b> {billDate(bill.date)}
          </div>
          {bill.references.map(({ label, value }) => (
            <div key={label}>
              <b>{label}:</b> {value}
            </div>
          ))}
        </div>
      </div>

      <Parties billTo={bill.billTo} vehicle={bill.vehicle} />

      {(complaint || workDone) && (
        <div className="py-2">
          {complaint && (
            <div>
              <b>Complaint:</b> {complaint}
            </div>
          )}
          {workDone && (
            <div className="whitespace-pre-wrap">
              <b>Work done:</b> {workDone}
            </div>
          )}
        </div>
      )}
    </>
  )
}
