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
  Cash: 'badge-approved',
  UPI: 'badge-received',
  Card: 'badge bg-accent/10 text-accent',
  Credit: 'badge-pending',
  admin: 'badge-admin',
  manager: 'badge bg-accent/10 text-accent',
  employee: 'badge-employee',
  superadmin: 'badge-rejected',
}
export function StatusBadge({ status }: { status: string }) {
  return <span className={BADGE_MAP[status] || 'badge bg-surface-3 text-muted'}>{status}</span>
}
