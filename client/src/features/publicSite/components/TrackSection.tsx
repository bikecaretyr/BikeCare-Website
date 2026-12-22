import { Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Field, Spinner } from '@/shared/ui'
import { SectionHeading } from './SectionHeading'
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
        <div className="my-3 text-center text-xs text-subtle">— or —</div>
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
          {isSearching ? (
            <Spinner size="sm" />
          ) : (
            <>
              <Search size={16} aria-hidden />
              Check Status
            </>
          )}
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
    <section id="track" className="public-section slant relative bg-surface">
      <div className="mx-auto grid max-w-6xl items-start gap-6 lg:grid-cols-2">
        <SectionHeading
          tag="Real-Time Status"
          title="Track Your Vehicle"
          intro="Enter your vehicle number or registered phone to see service status."
        />
        <div className="min-w-0 rounded-2xl border border-border bg-bg p-5 sm:p-7">
          <TrackForm />
        </div>
      </div>
    </section>
  )
}
