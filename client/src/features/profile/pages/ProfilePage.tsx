import { useNavigate } from 'react-router-dom'
import { useAccess, useAuth } from '@/features/auth'
import { useBranch } from '@/features/branches'
import { BranchGstCard } from '../components/BranchGstCard'
import { ChangePasswordCard } from '../components/ChangePasswordCard'

function AccountCard() {
  const { user, branchId, isManager } = useAccess()
  // Right after sign-in the user holds only the branch ID
  const { data: branch } = useBranch(branchId)
  const branchName = branch?.name ?? (branchId || isManager ? '—' : 'All Branches')

  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 shrink-0 rounded-full bg-gradient-to-br from-amber to-orange-600 flex items-center justify-center text-xl font-bold text-black">
          {user?.name[0].toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="font-semibold break-words">{user?.name}</div>
          <div className="text-sm text-gray-400 break-all">{user?.email}</div>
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
  )
}

export function ProfilePage() {
  const { logout } = useAuth()
  const { isEmployee, isManager, isSuperAdmin } = useAccess()
  const navigate = useNavigate()

  return (
    <div className={`space-y-4 ${isEmployee ? '' : 'max-w-lg'}`}>
      <h1 className="page-title">👤 My Profile</h1>
      <AccountCard />
      {isManager && <BranchGstCard />}
      {/* The superadmin's password is set on the server, and its menu has the logout button */}
      {!isSuperAdmin && (
        <>
          <ChangePasswordCard />
          <button
            type="button"
            className="btn-danger w-full"
            onClick={async () => {
              await logout()
              navigate('/login')
            }}
          >
            🚪 Logout
          </button>
        </>
      )}
    </div>
  )
}
