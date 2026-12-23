import type { BillEdit } from '../api'
import { editInput, toAmount } from './billInputs'
import { ExtraItemRows } from './ExtraItemRows'
import { SpareRows } from './SpareRows'

const CHARGES = [
  ['labourCharge', 'Labour ₹'],
  ['waterWash', 'Water wash ₹'],
  ['discount', 'Discount ₹'],
] as const

interface JobBillEditorProps {
  draft: BillEdit
  onChange: (changes: Partial<BillEdit>) => void
}

export function JobBillEditor({ draft, onChange }: JobBillEditorProps) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CHARGES.map(([field, label]) => (
          <label key={field} className="form-label">
            {label}
            <input
              className={editInput}
              type="number"
              min="0"
              value={draft[field]}
              onChange={e => onChange({ [field]: toAmount(e.target.value) })}
            />
          </label>
        ))}
      </div>
      <label className="form-label">
        Work done
        <textarea
          className={editInput}
          rows={2}
          value={draft.workDone}
          onChange={e => onChange({ workDone: e.target.value })}
        />
      </label>
      <SpareRows spares={draft.sparesUsed} onChange={sparesUsed => onChange({ sparesUsed })} />
      <ExtraItemRows items={draft.extraItems} onChange={extraItems => onChange({ extraItems })} />
    </>
  )
}
