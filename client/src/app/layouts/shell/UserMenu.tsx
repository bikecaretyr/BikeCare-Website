import * as Menu from '@radix-ui/react-dropdown-menu'
import { ChevronDown, LogOut, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth'
import { Confirm } from '@/shared/ui'

const ITEM =
  'flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-3 text-sm outline-none data-[highlighted]:bg-surface-2'

export function UserMenu({ profilePath }: { profilePath: string }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)

  return (
    <>
      <Menu.Root modal={false}>
        <Menu.Trigger className="btn-ghost gap-2 px-2">
          <span
            aria-hidden
            className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand to-orange-600 text-xs font-bold text-black"
          >
            {user?.name[0]?.toUpperCase()}
          </span>
          <span className="hidden max-w-32 truncate text-fg md:block">{user?.name}</span>
          <span className="sr-only">account menu</span>
          <ChevronDown size={14} aria-hidden className="hidden md:block" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content
            align="end"
            sideOffset={6}
            className="z-50 w-56 animate-fade-in rounded-xl border border-border bg-surface p-1.5 text-fg shadow-pop"
          >
            <div className="px-3 py-2">
              <div className="truncate text-sm font-semibold">{user?.name}</div>
              <div className="text-xs capitalize text-subtle">{user?.role.replace('_', ' ')}</div>
            </div>
            <Menu.Separator className="my-1 h-px bg-border" />
            <Menu.Item className={ITEM} onSelect={() => navigate(profilePath)}>
              <UserRound size={16} aria-hidden />
              My profile
            </Menu.Item>
            <Menu.Item className={`${ITEM} text-danger`} onSelect={() => setConfirming(true)}>
              <LogOut size={16} aria-hidden />
              Log out
            </Menu.Item>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>

      <Confirm
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={async () => {
          await logout()
          navigate('/login')
        }}
        title="Log out?"
        message="You'll need to log back in to access the panel."
        danger
      />
    </>
  )
}
