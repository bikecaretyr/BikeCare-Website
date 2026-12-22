import { useState, type FormEvent } from 'react'
import { StatusBadge } from '@/shared/ui'
import { TrackError } from './TrackError'
import { useTrackVehicle } from './useTrackVehicle'

/** The small tracker beside the headline: shows the latest visit only */
export function QuickTracker() {
  const [vehicle, setVehicle] = useState('')
  const [phone, setPhone] = useState('')
  const { jobs, error, notFound, isSearching, retry, search } = useTrackVehicle()
  const latest = jobs[0]

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (vehicle.trim() || phone.trim()) search(vehicle, phone)
  }

  return (
    <div className="card p-6 w-full max-w-sm shadow-2xl">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-3 h-3 rounded-full bg-red-500" />
        <span className="w-3 h-3 rounded-full bg-amber" />
        <span className="w-3 h-3 rounded-full bg-green-500" />
        <span className="text-xs text-gray-500 ml-1">Quick Vehicle Tracker</span>
      </div>
      <form onSubmit={submit}>
        <input
          className="input mb-3 uppercase"
          aria-label="Vehicle number"
          placeholder="TN59AB1234"
          value={vehicle}
          onChange={e => setVehicle(e.target.value.toUpperCase())}
        />
        <input
          className="input mb-3"
          aria-label="Phone number"
          type="tel"
          autoComplete="tel"
          placeholder="Or your phone number"
          value={phone}
          onChange={e => setPhone(e.target.value)}
        />
        <button type="submit" className="btn-primary w-full" disabled={isSearching}>
          {isSearching ? 'Searching...' : 'Check Status'}
        </button>
      </form>
      {error && <TrackError message={error.message} onRetry={notFound ? undefined : () => retry()} />}
      {latest && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex justify-between items-center mb-1">
            <span className="font-heading text-base font-bold text-amber">{latest.vehicleNumber}</span>
            <StatusBadge status={latest.status} />
          </div>
          <p className="text-xs text-gray-400">
            {latest.jobNo} · {latest.serviceMode}
          </p>
        </div>
      )}
    </div>
  )
}
