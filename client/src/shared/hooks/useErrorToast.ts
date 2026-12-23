import { useEffect } from 'react'
import { toast } from '../ui'

/** For loads with no place of their own to show a failure, such as the options of a field */
export function useErrorToast(error: Error | null) {
  useEffect(() => {
    if (error) toast(error.message, 'error')
  }, [error])
}
