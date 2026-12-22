import { useBranches } from '../queries'

interface BranchSelectProps {
  value: string
  onChange: (branchId: string) => void
  /** Offers "no particular branch" under this label, for filters */
  allLabel?: string
}

export function BranchSelect({ value, onChange, allLabel }: BranchSelectProps) {
  const { data: branches = [], error } = useBranches()

  return (
    <>
      <select className="input" aria-label="Branch" value={value} onChange={e => onChange(e.target.value)}>
        <option value="">{allLabel ?? 'Select branch'}</option>
        {branches.map(b => (
          <option key={b._id} value={b._id}>
            {b.name}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-400">{error.message}</p>}
    </>
  )
}
