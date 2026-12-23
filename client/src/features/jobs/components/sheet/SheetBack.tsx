import type { JobCard } from '@/shared/types'
import { Box, Check, Section, Signature } from './parts'

const FINAL_CHECKS = [
  'Engine oil checked',
  'Brake checked',
  'Clutch checked',
  'Chain adjusted',
  'Lights checked',
  'Horn checked',
  'Tyre pressure checked',
  'Road test completed',
  'Water wash completed',
  'Customer complaint verified',
]

/** Page 2: blank tables and the final check, filled in by hand */
export function SheetBack({ job }: { job: JobCard }) {
  return (
    <div
      id="job-intake-back"
      className="mx-auto mt-4 max-w-5xl bg-white text-black p-5 rounded-lg shadow-xl text-[11px] font-print print:mt-0 print:shadow-none print:rounded-none"
    >
      <div className="text-center border-b-2 border-black pb-2">
        <h2 className="text-xl font-bold">WORKSHOP BACK SIDE / FINAL CHECK</h2>
        <div>
          J.C. No: <strong>{job.jobNo}</strong> | Vehicle: <strong>{job.vehicleNumber}</strong>
        </div>
      </div>

      <Section title="PARTS USED / SPARES DETAILS">
        <table className="w-full border-collapse text-[11px]">
          <thead>
            <tr>
              <th className="border border-black p-1">Part No</th>
              <th className="border border-black p-1">Description</th>
              <th className="border border-black p-1">Qty</th>
              <th className="border border-black p-1">Amount</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 7 }).map((_, i) => (
              <tr key={i}>
                <td className="border border-black p-1 h-6"></td>
                <td className="border border-black p-1"></td>
                <td className="border border-black p-1"></td>
                <td className="border border-black p-1"></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="LABOUR DETAILS">
        <table className="w-full border-collapse text-[11px]">
          <thead>
            <tr>
              <th className="border border-black p-1">Work Description</th>
              <th className="border border-black p-1">Amount</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                <td className="border border-black p-1 h-6"></td>
                <td className="border border-black p-1 w-32"></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="FINAL INSPECTION">
        <div className="grid grid-cols-2 gap-2">
          {FINAL_CHECKS.map(x => (
            <Check key={x} label={x} />
          ))}
        </div>
      </Section>

      <Section title="CUSTOMER CONTACT DETAILS">
        <div className="grid grid-cols-2 gap-2">
          <Box label="Person Contacted" value="" />
          <Box label="Contact By" value="" />
          <Box label="Date of Contact" value="" />
          <Box label="Time of Contact" value="" />
          <Box label="Revised Delivery Time" value="" />
          <Box label="Revised Estimate Cost" value="" />
        </div>
      </Section>

      <Section title="TERMS / CUSTOMER DECLARATION">
        <div className="min-h-20 text-[10px] leading-relaxed">
          I acknowledge that the vehicle has been serviced/repaired as per the work instructions. I have checked the
          vehicle condition, received the vehicle, and accept the final delivery. Any additional work or cost has been
          explained before delivery.
        </div>
      </Section>

      <div className="grid grid-cols-3 gap-4 mt-4">
        <Signature label="Customer Signature" />
        <Signature label="Billing Sign & Seal" />
        <Signature label="Supervisor Signature" />
      </div>
    </div>
  )
}
