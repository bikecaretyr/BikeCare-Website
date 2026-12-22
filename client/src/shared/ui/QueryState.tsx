import type { ReactNode } from 'react'
import { Empty } from './Empty'
import { Spinner } from './Spinner'

interface QueryStateProps {
  isLoading: boolean
  error: Error | null
  onRetry: () => void
  isEmpty?: boolean
  emptyText?: string
  emptyIcon?: string
  children: ReactNode
}

export function QueryState({ isLoading, error, onRetry, isEmpty, emptyText, emptyIcon, children }: QueryStateProps) {
  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }
  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12 text-sm text-red-400">
        <p>{error.message}</p>
        <button type="button" className="btn-outline text-xs" onClick={onRetry}>
          Retry
        </button>
      </div>
    )
  }
  if (isEmpty) return <Empty icon={emptyIcon} text={emptyText} />
  return <>{children}</>
}
