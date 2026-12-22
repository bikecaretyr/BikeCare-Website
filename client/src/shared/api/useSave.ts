import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from '../ui'

interface SaveOptions<TData, TInput> {
  mutationFn: (input: TInput) => Promise<TData>
  /** First words of the query keys to refresh, e.g. ['jobs', 'parts'] */
  invalidates?: string[]
  success?: string | ((data: TData) => string)
  onSuccess?: (data: TData, input: TInput) => void
}

export function useSave<TData, TInput = void>(options: SaveOptions<TData, TInput>) {
  const { mutationFn, invalidates = [], success, onSuccess } = options
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: (data: TData, input: TInput) => {
      for (const key of invalidates) queryClient.invalidateQueries({ queryKey: [key] })
      const message = typeof success === 'function' ? success(data) : success
      if (message) toast(message, 'success')
      onSuccess?.(data, input)
    },
    onError: error => toast(error.message, 'error'),
  })
}
