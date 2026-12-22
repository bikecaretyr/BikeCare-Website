import { useState, type FormEvent } from 'react'
import { Field, Spinner } from '@/shared/ui'
import { TrackError } from './TrackError'
import { TrackResult } from './TrackResult'
import { useTrackVehicle } from './useTrackVehicle'

function TrackForm() {
  const [vehicle, setVehicle] = useState('')
  const [phone, setPhone] = useState('')
  const [missing, setMissing] = useState(false)
  const { jobs, error, notFound, isSearching, retry, search } = useTrackVehicle()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const empty = !vehicle.trim() && !phone.trim()
    setMissing(empty)
    if (!empty) search(vehicle, phone)
  }

  return (
    <>
      <form onSubmit={submit}>
        <Field label="Vehicle Number">
          <input
            className="input uppercase"
            placeholder="TN59AB1234"
            value={vehicle}
            onChange={e => setVehicle(e.target.value.toUpperCase())}
          />
        </Field>
        <div className="text-center text-xs text-gray-600 my-3">— or —</div>
        <Field label="Phone Number">
          <input
            className="input"
            type="tel"
            autoComplete="tel-national"
            placeholder="9876543210"
            maxLength={10}
            value={phone}
            onChange={e => setPhone(e.target.value)}
          />
        </Field>
        <button type="submit" className="btn-primary w-full mt-4" disabled={isSearching}>
          {isSearching ? <Spinner size="sm" /> : '🔍 Check Status'}
        </button>
      </form>
      {missing ? (
        <TrackError message="Enter vehicle number or phone" />
      ) : (
        <>
          {error && <TrackError message={error.message} onRetry={notFound ? undefined : () => retry()} />}
          <ul>
            {jobs.map(job => (
              <TrackResult key={job._id} job={job} />
            ))}
          </ul>
        </>
      )}
    </>
  )
}

export function TrackSection() {
  return (
    <section id="track" className="py-20 px-6 bg-surface">
      <div className="max-w-6xl mx-auto">
        <div className="section-tag">Real-Time Status</div>
        <h2 className="section-title">Track Your Vehicle</h2>
        <p className="text-gray-400 text-base mb-8">
          Enter your vehicle number or registered phone to see service status.
        </p>
        <div className="bg-[#090b10] border border-border rounded-xl p-5 sm:p-7 max-w-lg">
          <TrackForm />
        </div>
      </div>
    </section>
  )
}
