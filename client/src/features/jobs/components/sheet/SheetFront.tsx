import type { Branch, JobCard } from '@/shared/types'
import { BigBlank, Box, Check, LineBox, Section, Signature } from './parts'

const ACCESSORIES = [
  'Helmet',
  'RC Book',
  'Insurance',
  'Tool Kit',
  'Mirror',
  'Side Box',
  'Mobile Holder',
  'Charger',
  'Seat Cover',
  'Key Chain',
  'Number Plate',
  'Others',
]
const FUEL_LEVELS = ['E', '1', '2', '3', '4', '5', '6', '7', 'F']
const CONDITION_MARKS = ['Dent - D', 'Scratch - S', 'Missing - M', 'Peel Off - P']
const WORKSHOP_CHECKS = [
  'Engine oil check / replace',
  'Brake check',
  'Clutch check',
  'Chain clean & adjust',
  'Battery check',
  'Lights / horn check',
  'Self start check',
  'Tyre pressure',
  'Suspension check',
  'Water wash',
  'Road test',
  'Final inspection',
]

/** Page 1: the intake details and checklists */
export function SheetFront({ job }: { job: JobCard }) {
  const branch: Branch | undefined = typeof job.branch === 'string' ? undefined : job.branch
  const today = new Date().toLocaleDateString('en-IN')

  return (
    <div
      id="job-intake-sheet"
      className="mx-auto max-w-5xl bg-white text-black p-5 rounded-lg shadow-xl text-[11px] font-print"
    >
      <div className="text-center border-b-2 border-black pb-2">
        <h1 className="text-2xl font-bold">BALAJI MOTORS BIKE CARE</h1>
        <div className="text-sm font-semibold">{branch?.name || 'Workshop Job Card'}</div>
        <div>
          {branch?.address?.street || ''} {branch?.address?.city || ''}
        </div>
        <div>
          Phone: {branch?.phone || '—'} {branch?.whatsapp ? ` | WhatsApp: ${branch.whatsapp}` : ''}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 border-b border-black py-2">
        <Box label="J.C. No" value={job.jobNo} />
        <Box label="Date" value={today} />
        <Box label="Vehicle No" value={job.vehicleNumber} />
        <Box label="KM Reading" value={job.kmReading ? `${job.kmReading} km` : ''} />

        <Box label="Customer Name" value={job.customerName || ''} />
        <Box label="Phone" value={job.customerPhone || ''} />
        <Box label="Brand / Model" value={`${job.brand} ${job.model || ''}`} />
        <Box label="Mechanic" value={job.mechanic || ''} />

        <Box label="Service Type" value={job.serviceMode} />
        <Box
          label="Expected Delivery"
          value={job.expectedDelivery ? new Date(job.expectedDelivery).toLocaleDateString('en-IN') : ''}
        />
        <Box label="Engine Oil" value={job.engineOil || ''} />
        <Box label="Status" value={job.status} />
      </div>

      <Section title="CUSTOMER COMPLAINT / REQUEST">
        <div className="min-h-16 border border-black p-2">{job.complaint || ''}</div>
      </Section>

      <Section title="ACCESSORIES CHECK">
        <div className="grid grid-cols-4 gap-2">
          {ACCESSORIES.map(x => (
            <Check key={x} label={x} />
          ))}
        </div>
      </Section>

      <Section title="FUEL LEVEL">
        <div className="grid grid-cols-9 gap-1 text-center">
          {FUEL_LEVELS.map(x => (
            <div key={x} className="border border-black h-8 flex items-center justify-center">
              {x}
            </div>
          ))}
        </div>
      </Section>

      <Section title="PHYSICAL / PAINT CONDITION">
        <div className="grid grid-cols-4 gap-2">
          {CONDITION_MARKS.map(x => (
            <Check key={x} label={x} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <LineBox title="LH Side Notes" />
          <LineBox title="RH Side Notes" />
        </div>
      </Section>

      <Section title="WORKSHOP CHECKLIST">
        <div className="grid grid-cols-2 gap-x-6 gap-y-1">
          {WORKSHOP_CHECKS.map(x => (
            <Check key={x} label={x} />
          ))}
        </div>
      </Section>

      <Section title="MANUAL WORK NOTES">
        <div className="grid grid-cols-3 gap-1">
          <BigBlank title="Mechanic Notes" />
          <BigBlank title="Parts / Spares Notes" />
          <BigBlank title="Supervisor Notes" />
        </div>
      </Section>

      <Section title="CUSTOMER ACKNOWLEDGEMENT">
        <div className="grid grid-cols-2 gap-4">
          <div className="border border-black p-2 min-h-24">
            I acknowledge that the above vehicle has been handed over for service/repair. Delivery time and estimate may
            change after inspection.
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Signature label="Customer Signature" />
            <Signature label="Service Advisor Signature" />
          </div>
        </div>
      </Section>
    </div>
  )
}
