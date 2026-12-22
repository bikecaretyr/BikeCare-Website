import { useState } from 'react'
import { usePagedList } from '@/shared/api/usePagedList'
import { Pagination, QueryState, SearchInput } from '@/shared/ui'
import { listAuditLogs } from '../api'
import { AuditEntry } from '../components/AuditEntry'

const SEVERITIES = ['critical', 'high', 'medium', 'low']

export function AuditPage() {
  const [search, setSearch] = useState('')
  const [severity, setSeverity] = useState('')
  const logs = usePagedList(['audit', 'list'], listAuditLogs, { search, severity })

  return (
    <div className="space-y-4 max-w-6xl">
      <h1 className="page-title">🔍 Audit Logs</h1>
      <div className="flex gap-2">
        <SearchInput
          className="flex-1 min-w-0 text-xs"
          placeholder="Search action, actor..."
          value={search}
          onChange={setSearch}
        />
        <select
          className="input w-auto text-xs"
          aria-label="Severity"
          value={severity}
          onChange={e => setSeverity(e.target.value)}
        >
          <option value="">All Severity</option>
          {SEVERITIES.map(s => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>
      <QueryState
        isLoading={logs.isLoading}
        error={logs.error}
        onRetry={logs.refetch}
        isEmpty={logs.rows.length === 0}
        emptyIcon="🔍"
        emptyText="No logs"
      >
        <div className="card divide-y divide-border/50">
          {logs.rows.map(log => (
            <AuditEntry key={log._id} log={log} />
          ))}
        </div>
        <Pagination page={logs.page} pages={logs.pages} total={logs.total} onPage={logs.setPage} />
      </QueryState>
    </div>
  )
}
