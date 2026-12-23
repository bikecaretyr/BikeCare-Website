import { useQuery } from '@tanstack/react-query'
import * as api from './api'

/** The app's one poll: the bell and the menu badges share it */
export const useSummary = () =>
  useQuery({
    queryKey: ['notifications', 'summary'],
    queryFn: api.getSummary,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  })
