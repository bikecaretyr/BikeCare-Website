import { CalendarPlus, CircleCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { Field, Spinner } from '@/shared/ui'
import { CustomerFields, VehicleFields, VisitFields } from './BookingFields'
import { useBookingForm } from './useBookingForm'

function BookingSuccess({ bookingRef, onBookAnother }: { bookingRef: string; onBookAnother: () => void }) {
  return (
    <div role="status" className="rounded-xl border border-success/30 bg-success/5 px-4 py-10 text-center">
      <CircleCheck size={44} aria-hidden className="mx-auto mb-3 text-success" />
      <div className="font-semibold mb-2">Booking Submitted!</div>
      <div className="display text-4xl text-success">{bookingRef}</div>
      <p className="mt-2 text-sm text-muted">We'll call you within 2 hours to confirm.</p>
      <button type="button" className="btn-outline mt-4 text-xs" onClick={onBookAnother}>
        Book Another
      </button>
    </div>
  )
}

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs text-black">
          {number}
        </span>
        {title}
      </legend>
      {children}
    </fieldset>
  )
}

export function BookingRequestForm() {
  const form = useBookingForm()
  const { values, set } = form

  if (form.bookingRef) return <BookingSuccess bookingRef={form.bookingRef} onBookAnother={form.bookAnother} />
  return (
    <form className="space-y-6" onSubmit={form.submit} noValidate>
      <Step number={1} title="Your details">
        <CustomerFields form={form} />
        <Field label="Email (optional)">
          <input
            className="input"
            type="email"
            autoComplete="email"
            placeholder="yourmail@example.com"
            value={values.customerEmail}
            onChange={e => set('customerEmail', e.target.value)}
          />
        </Field>
      </Step>
      <Step number={2} title="Your bike">
        <VehicleFields form={form} />
        <Field label="What needs fixing?">
          <textarea
            className="input resize-none"
            rows={3}
            placeholder="Describe the issue..."
            value={values.serviceNote}
            onChange={e => set('serviceNote', e.target.value)}
          />
        </Field>
      </Step>
      <Step number={3} title="Your visit">
        <VisitFields form={form} />
      </Step>
      <button type="submit" className="btn-primary w-full py-3.5 text-base" disabled={form.isSaving}>
        {form.isSaving ? (
          <Spinner size="sm" />
        ) : (
          <>
            <CalendarPlus size={18} aria-hidden />
            Submit Booking Request
          </>
        )}
      </button>
    </form>
  )
}
