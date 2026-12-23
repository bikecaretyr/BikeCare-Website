import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { PageResult } from './paged'

export function usePagedList<T, F extends object, R extends PageResult<T> = PageResult<T>>(
  key: readonly unknown[],
  fetcher: (params: F & { page: number }) => Promise<R & PageResult<T>>,
  filters: F
) {
  const signature = JSON.stringify(filters)
  const [state, setState] = useState({ signature, page: 1 })
  const page = state.signature === signature ? state.page : 1
  if (state.signature !== signature) setState({ signature, page: 1 })

  const query = useQuery({
    queryKey: [...key, filters, page],
    queryFn: () => fetcher({ ...filters, page }),
    placeholderData: keepPreviousData,
  })

  // The last row of the last page may have been removed
  const lastPage = Math.max(1, query.data?.pages ?? page)
  if (page > lastPage && !query.isPlaceholderData) setState({ signature, page: lastPage })

  return {
    rows: query.data?.rows ?? [],
    total: query.data?.total ?? 0,
    pages: query.data?.pages ?? 1,
    page,
    setPage: (next: number) => setState({ signature, page: next }),
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
  }
}
