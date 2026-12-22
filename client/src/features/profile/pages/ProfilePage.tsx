import { useNavigate } from 'react-router-dom'
import { useAccess, useAuth } from '@/features/auth'
import { ChangePasswordCard } from './ChangePasswordCard'
import { BranchGstCard } from './BranchGstCard'

export function ProfilePage() {
  const { logout } = useAuth()
  const { user, isEmployee, isManager, isSuperAdmin } = useAccess()
  const navigate = useNavigate()
  const branchName =
    typeof user?.branch === 'object' && user.branch ? user.branch.name : isManager ? '—' : 'All Branches'

  return (
    <div className={`space-y-4 ${isEmployee ? '' : 'max-w-lg'}`}>
      <h1 className="page-title">👤 My Profile</h1>
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber to-orange-600 flex items-center justify-center text-xl font-bold text-black">
            {user?.name[0].toUpperCase()}
          </div>
          <div>
            <div className="font-semibold">{user?.name}</div>
            <div className="text-sm text-gray-400">{user?.email}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm pt-3 border-t border-border">
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-0.5">Role</div>
            <div className="capitalize">{user?.role}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-0.5">Branch</div>
            <div>{branchName}</div>
          </div>
        </div>
      </div>
      {isManager && <BranchGstCard />}
      <ChangePasswordCard />
      {!isSuperAdmin && (
        <button
          className="btn-danger w-full"
          onClick={async () => {
            await logout()
            navigate('/login')
          }}
        >
          🚪 Logout
        </button>
      )}
    </div>
  )
}
