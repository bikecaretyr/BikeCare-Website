import { Field, Spinner } from '@/shared/ui'
import { CustomerFields, VehicleFields, VisitFields } from './BookingFields'
import { useBookingForm } from './useBookingForm'

function BookingSuccess({ bookingRef, onBookAnother }: { bookingRef: string; onBookAnother: () => void }) {
  return (
    <div role="status" className="text-center py-8 bg-green-500/5 border border-green-500/20 rounded-xl">
      <div className="text-4xl mb-3">🎉</div>
      <div className="font-semibold mb-2">Booking Submitted!</div>
      <div className="font-heading text-2xl font-bold text-green-400">{bookingRef}</div>
      <p className="text-xs text-gray-400 mt-2">We'll call you within 2 hours to confirm.</p>
      <button type="button" className="btn-outline mt-4 text-xs" onClick={onBookAnother}>
        Book Another
      </button>
    </div>
  )
}

export function BookingRequestForm() {
  const form = useBookingForm()
  const { values, set } = form

  if (form.bookingRef) return <BookingSuccess bookingRef={form.bookingRef} onBookAnother={form.bookAnother} />
  return (
    <form className="space-y-3" onSubmit={form.submit} noValidate>
      <CustomerFields form={form} />
      <VehicleFields form={form} />
      <VisitFields form={form} />
      <Field label="What needs fixing?">
        <textarea
          className="input resize-none"
          rows={3}
          placeholder="Describe the issue..."
          value={values.serviceNote}
          onChange={e => set('serviceNote', e.target.value)}
        />
      </Field>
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
      <button type="submit" className="btn-primary w-full py-3" disabled={form.isSaving}>
        {form.isSaving ? <Spinner size="sm" /> : '📅 Submit Booking Request'}
      </button>
    </form>
  )
}
