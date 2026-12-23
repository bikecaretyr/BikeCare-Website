import { useQuery } from '@tanstack/react-query'
import * as api from './api'

export const useShelves = (branch?: string) =>
  useQuery({ queryKey: ['shelves', 'list', branch], queryFn: () => api.listShelves(branch!), enabled: !!branch })
