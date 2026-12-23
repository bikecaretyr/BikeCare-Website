import { useAccess } from '@/features/auth'
import { useBranches } from '@/features/branches'
import { useErrorToast } from '@/shared/hooks/useErrorToast'

export function PortalGreeting() {
  const { user, branchId } = useAccess()
  // Right after sign-in the user holds only the branch ID
  const { data: branches, error } = useBranches()
  useErrorToast(error)
  const branch = branches?.find(b => b._id === branchId)

  return (
    <div className="bg-gradient-to-br from-brand/10 to-transparent border border-brand/20 rounded-xl p-4">
      <div className="font-heading text-3xl font-bold uppercase">Hey, {user?.name.split(' ')[0]}!</div>
      <div className="text-xs text-muted mt-1">
        {branch && `${branch.name} · `}
        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
      </div>
    </div>
  )
}
