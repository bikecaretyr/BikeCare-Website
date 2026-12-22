import { useAccess } from '@/features/auth'
import { useBranches } from '@/features/branches'

export function PortalGreeting() {
  const { user, branchId } = useAccess()
  // Right after sign-in the user holds only the branch ID
  const { data: branches } = useBranches()
  const branch = branches?.find(b => b._id === branchId)

  return (
    <div className="bg-gradient-to-br from-amber/10 to-transparent border border-amber/20 rounded-xl p-4">
      <div className="font-heading text-lg font-bold">👋 Hey, {user?.name.split(' ')[0]}!</div>
      <div className="text-xs text-gray-400 mt-1">
        {branch && `📍 ${branch.name} · `}
        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
      </div>
    </div>
  )
}
