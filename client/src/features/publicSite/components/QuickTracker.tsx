import { useState, type FormEvent } from 'react'
import { StatusBadge } from '@/shared/ui'
import { TrackError } from './TrackError'
import { useTrackVehicle } from './useTrackVehicle'

/** The small tracker under the hero art: shows the latest visit only */
export function QuickTracker() {
  const [vehicle, setVehicle] = useState('')
  const [phone, setPhone] = useState('')
  const { jobs, error, notFound, isSearching, retry, search } = useTrackVehicle()
  const latest = jobs[0]

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (vehicle.trim() && phone.trim()) search(vehicle, phone)
  }

  return (
    <div className="card w-full max-w-lg p-5 shadow-pop">
      <p className="display mb-3 text-xl">Quick Vehicle Tracker</p>
      <form onSubmit={submit} className="grid gap-2 sm:grid-cols-2">
        <input
          className="input uppercase"
          aria-label="Vehicle number"
          placeholder="TN59AB1234"
          required
          value={vehicle}
          onChange={e => setVehicle(e.target.value.toUpperCase())}
        />
        <input
          className="input"
          aria-label="Phone number"
          type="tel"
          autoComplete="tel"
          placeholder="Phone number"
          required
          value={phone}
          onChange={e => setPhone(e.target.value)}
        />
        <button type="submit" className="btn-primary sm:col-span-2" disabled={isSearching}>
          {isSearching ? 'Searching...' : 'Check Status'}
        </button>
      </form>
      {error && <TrackError message={error.message} onRetry={notFound ? undefined : () => retry()} />}
      {latest && (
        <div className="mt-4 border-t border-border pt-4">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="display text-2xl text-brand-ink">{latest.vehicleNumber}</span>
            <StatusBadge status={latest.status} />
          </div>
          <p className="text-xs text-muted">
            {latest.jobNo} · {latest.serviceMode}
          </p>
        </div>
      )}
    </div>
  )
}
