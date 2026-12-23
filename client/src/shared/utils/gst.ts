// GST arithmetic for bills. Prices are GST-inclusive, so tax is worked backwards
// from the amount. All sums are done in paise to avoid rounding drift.

export interface BillLine {
  description: string
  hsn: string
  rate: number // GST %
  qty: number
  price: number // per unit, GST included
}

export interface TaxRow {
  hsn: string
  rate: number
  taxable: number
  cgst: number
  sgst: number
}

const paise = (n: number) => Math.round(n * 100)

// The discount is spread over HSN/rate groups in proportion to their value
export function billTotals(lines: BillLine[], discount: number) {
  const groups = new Map<string, { hsn: string; rate: number; gross: number }>()
  for (const line of lines) {
    const key = `${line.hsn}|${line.rate}`
    const group = groups.get(key) ?? { hsn: line.hsn, rate: line.rate, gross: 0 }
    group.gross += paise(line.qty * line.price)
    groups.set(key, group)
  }

  const subtotal = [...groups.values()].reduce((sum, g) => sum + g.gross, 0)
  const off = Math.min(Math.max(0, paise(discount)), subtotal)

  let allocated = 0
  const rows: TaxRow[] = [...groups.values()].map((g, i) => {
    const share = i === groups.size - 1 ? off - allocated : Math.round((off * g.gross) / (subtotal || 1))
    allocated += share
    const net = g.gross - share
    const half = Math.round((net * g.rate) / (100 + g.rate) / 2) // CGST and SGST are equal
    return { hsn: g.hsn, rate: g.rate, taxable: (net - 2 * half) / 100, cgst: half / 100, sgst: half / 100 }
  })

  return { rows, subtotal: subtotal / 100, discount: off / 100, total: (subtotal - off) / 100 }
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
]
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

// Indian numbering: crore, lakh, thousand
function words(n: number): string {
  if (n < 20) return ONES[n]
  if (n < 100) return [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join(' ')
  for (const [size, name] of [
    [10000000, 'Crore'],
    [100000, 'Lakh'],
    [1000, 'Thousand'],
    [100, 'Hundred'],
  ] as const) {
    if (n >= size) return [words(Math.floor(n / size)), name, words(n % size)].filter(Boolean).join(' ')
  }
  return ''
}

export function amountInWords(amount: number): string {
  const total = paise(amount)
  const rupees = Math.floor(total / 100)
  const rest = total % 100
  return `Rupees ${words(rupees) || 'Zero'}${rest ? ` and ${words(rest)} Paise` : ''} Only`
}
