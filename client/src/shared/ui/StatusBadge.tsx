const BADGE_MAP: Record<string, string> = {
  Received: 'badge-received',
  'In Progress': 'badge-progress',
  Ready: 'badge-ready',
  Delivered: 'badge-delivered',
  Cancelled: 'badge-cancelled',
  Pending: 'badge-pending',
  Confirmed: 'badge-received',
  Approved: 'badge-approved',
  Rejected: 'badge-rejected',
  Completed: 'badge-approved',
  Paid: 'badge-approved',
  Partial: 'badge-pending',
  'Partially Returned': 'badge-pending',
  Returned: 'badge-rejected',
  Active: 'badge-approved',
  Inactive: 'badge-rejected',
  Cash: 'badge bg-green-500/10 text-green-400',
  UPI: 'badge bg-blue-500/10 text-blue-400',
  Card: 'badge bg-purple-500/10 text-purple-400',
  Credit: 'badge-pending',
  admin: 'badge-admin',
  manager: 'badge bg-purple-500/10 text-purple-400',
  employee: 'badge-employee',
  superadmin: 'badge bg-red-500/10 text-red-400',
}
export function StatusBadge({ status }: { status: string }) {
  return <span className={BADGE_MAP[status] || 'badge bg-gray-500/10 text-gray-400'}>{status}</span>
}
