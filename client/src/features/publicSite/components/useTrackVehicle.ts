import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/http'
import { trackVehicle } from '../api'

interface Search {
  vehicle: string
  phone: string
}

export function useTrackVehicle() {
  const [params, setParams] = useState<Search | null>(null)
  const query = useQuery({
    queryKey: ['jobs', 'track', params],
    queryFn: () => trackVehicle(params!),
    enabled: !!params,
    staleTime: 0, // the status of a bike changes during the day
  })

  const search = (vehicle: string, phone: string) => {
    const next = { vehicle: vehicle.trim(), phone: phone.trim() }
    if (next.vehicle === params?.vehicle && next.phone === params.phone) query.refetch()
    else setParams(next)
  }

  return {
    jobs: query.data ?? [],
    error: query.error,
    notFound: query.error instanceof ApiError && query.error.status === 404,
    isSearching: query.isFetching,
    retry: query.refetch,
    search,
  }
}
