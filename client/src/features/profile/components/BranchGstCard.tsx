import { useAccess } from '@/features/auth'
import { GstSettings, useBranch } from '@/features/branches'
import { QueryState } from '@/shared/ui'

export function BranchGstCard() {
  const { branchId } = useAccess()
  const { data: branch, isLoading, error, refetch } = useBranch(branchId)

  if (!branchId) return null
  return (
    <div className="card p-5 space-y-3">
      <div className="card-title">GST details{branch && ` — ${branch.name}`}</div>
      <QueryState isLoading={isLoading} error={branch ? null : error} onRetry={refetch}>
        {branch && <GstSettings branch={branch} />}
      </QueryState>
    </div>
  )
}
