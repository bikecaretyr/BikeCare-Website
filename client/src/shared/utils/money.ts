// All sums are done in paise and returned in rupees
const paise = (n: number) => Math.round(n * 100)

export const lineTotal = (price: number, qty: number) => paise(price * qty) / 100

export const itemsTotal = (lines: { sellingPrice: number; qty: number }[]) =>
  lines.reduce((sum, line) => sum + paise(line.sellingPrice * line.qty), 0) / 100

export function jobTotal(job: {
  sparesUsed?: { sellingPrice: number; qty: number }[]
  extraItems?: { rate: number; qty: number }[]
  labourCharge?: number
  waterWash?: number
  discount?: number
}) {
  const extras = (job.extraItems ?? []).reduce((sum, item) => sum + paise(item.rate * item.qty), 0)
  const sum =
    paise(itemsTotal(job.sparesUsed ?? [])) +
    extras +
    paise(job.labourCharge ?? 0) +
    paise(job.waterWash ?? 0) -
    paise(job.discount ?? 0)
  return Math.max(0, sum) / 100
}

export const amountDue = (total: number, paid: number) => Math.max(0, paise(total) - paise(paid)) / 100
