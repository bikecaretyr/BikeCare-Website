import { useAccess } from '@/features/auth'
import { GstSettings, useBranches } from '@/features/branches'

export function BranchGstCard() {
  const { branchId } = useAccess()
  const { data: branches, error } = useBranches()
  const branch = branches?.find(b => b._id === branchId)

  if (error) return <p className="text-sm text-red-400">Could not load GST details</p>
  if (!branch) return null
  return (
    <div className="card p-5 space-y-3">
      <div className="card-title">GST details — {branch.name}</div>
      <GstSettings branch={branch} />
    </div>
  )
}
