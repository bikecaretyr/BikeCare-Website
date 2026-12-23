import { RotateCw, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { Empty } from './Empty'
import { SkeletonList } from './Skeleton'

interface QueryStateProps {
  isLoading: boolean
  error: Error | null
  onRetry: () => void
  isEmpty?: boolean
  emptyText?: string
  emptyIcon?: ReactNode
  children: ReactNode
}

export function QueryState({ isLoading, error, onRetry, isEmpty, emptyText, emptyIcon, children }: QueryStateProps) {
  if (isLoading) return <SkeletonList />
  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 px-4 py-12 text-center text-sm text-danger">
        <TriangleAlert size={28} aria-hidden />
        <p>{error.message}</p>
        <button type="button" className="btn-outline text-xs" onClick={onRetry}>
          <RotateCw size={14} aria-hidden />
          Retry
        </button>
      </div>
    )
  }
  if (isEmpty) return <Empty icon={emptyIcon} text={emptyText} />
  return <>{children}</>
}
