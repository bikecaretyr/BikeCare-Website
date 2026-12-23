import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './http'

const isClientError = (error: unknown) => error instanceof ApiError && error.status >= 400 && error.status < 500

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failures, error) => failures < 1 && !isClientError(error),
      refetchOnWindowFocus: true,
    },
  },
})
