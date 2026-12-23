import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from '../ui'

interface SaveOptions<TData, TInput, TContext> {
  mutationFn: (input: TInput) => Promise<TData>
  /** First words of the query keys to refresh, e.g. ['jobs', 'parts'] */
  invalidates?: string[]
  success?: string | ((data: TData) => string)
  onSuccess?: (data: TData, input: TInput) => void
  /** For showing the change before the server answers: what it returns is handed to onError */
  onMutate?: (input: TInput) => Promise<TContext>
  onError?: (error: Error, input: TInput, context: TContext | undefined) => void
  onSettled?: () => void
}

export function useSave<TData, TInput = void, TContext = unknown>(options: SaveOptions<TData, TInput, TContext>) {
  const { mutationFn, invalidates = [], success, onSuccess, onMutate, onError, onSettled } = options
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onMutate,
    onSettled,
    onSuccess: (data: TData, input: TInput) => {
      for (const key of invalidates) queryClient.invalidateQueries({ queryKey: [key] })
      const message = typeof success === 'function' ? success(data) : success
      if (message) toast(message, 'success')
      onSuccess?.(data, input)
    },
    onError: (error: Error, input: TInput, context: TContext | undefined) => {
      onError?.(error, input, context)
      toast(error.message, 'error')
    },
  })
}
