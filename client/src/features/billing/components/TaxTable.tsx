import type { TaxRow } from '@/shared/utils/gst'
import { billMoney } from '../bills/format'
import { cell, head, num } from './billStyles'

const HEADERS = ['HSN/SAC', 'Taxable value', 'CGST %', 'CGST', 'SGST %', 'SGST', 'Total tax']

export function TaxTable({ rows }: { rows: TaxRow[] }) {
  return (
    <table className="invoice-break-avoid mt-3 w-full border-collapse">
      <thead>
        <tr>
          {HEADERS.map(h => (
            <th key={h} className={head}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(r => (
          <tr key={`${r.hsn}|${r.rate}`}>
            <td className={cell}>{r.hsn}</td>
            <td className={num}>{billMoney(r.taxable)}</td>
            <td className={num}>{r.rate / 2}%</td>
            <td className={num}>{billMoney(r.cgst)}</td>
            <td className={num}>{r.rate / 2}%</td>
            <td className={num}>{billMoney(r.sgst)}</td>
            <td className={num}>{billMoney(r.cgst + r.sgst)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
