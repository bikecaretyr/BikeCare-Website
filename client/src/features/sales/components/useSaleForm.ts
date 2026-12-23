import { useState } from 'react'
import { useAccess } from '@/features/auth'
import { useSave } from '@/shared/api/useSave'
import type { PaymentMode, Sale, SpareItem } from '@/shared/types'
import { amountDue, itemsTotal } from '@/shared/utils/money'
import { createSale, type SaleInput } from '../api'

const NO_CUSTOMER = { customerName: '', customerPhone: '', customerGstin: '' }

/** The new sale being filled in, its running sums, and saving it */
export function useSaleForm(onSaved: (sale: Sale) => void) {
  const { isGlobal, canManage, branchId: ownBranch } = useAccess()
  const [chosenBranch, setChosenBranch] = useState('')
  const [lines, setLines] = useState<SpareItem[]>([])
  const [customer, setCustomer] = useState(NO_CUSTOMER)
  const [discount, setDiscount] = useState('')
  // Follows the total until the user types an amount
  const [typedAmount, setTypedAmount] = useState<string | null>(null)
  const [mode, setMode] = useState<PaymentMode>('Cash')

  const branchId = isGlobal ? chosenBranch : ownBranch
  const total = amountDue(itemsTotal(lines), Number(discount))
  const amount = typedAmount ?? String(total)

  const save = useSave({
    mutationFn: createSale,
    invalidates: ['sales', 'parts', 'credits', 'reports'],
    success: data => data.message,
    onSuccess: data => onSaved(data.sale),
  })

  const input = (): SaleInput => ({
    branch: branchId,
    ...customer,
    items: lines.map(line => ({
      partId: line.partId!,
      vendorBatchId: line.vendorBatchId!,
      qty: line.qty,
      ...(canManage && { sellingPrice: line.sellingPrice }),
    })),
    ...(canManage && { discount: Number(discount) }),
    ...(Number(amount) !== 0 && { payment: { amount: Number(amount), mode } }),
  })

  return {
    isGlobal,
    canManage,
    branchId,
    /** Parts belong to a branch, so changing it empties the list */
    chooseBranch: (id: string) => {
      setChosenBranch(id)
      setLines([])
    },
    lines,
    setLines,
    customer,
    setCustomer: (changes: Partial<typeof NO_CUSTOMER>) => setCustomer(current => ({ ...current, ...changes })),
    discount,
    setDiscount,
    amount,
    setAmount: setTypedAmount,
    mode,
    setMode,
    total,
    balance: amountDue(total, Number(amount)),
    saving: save.isPending,
    save: () => save.mutate(input()),
  }
}

export type SaleFormState = ReturnType<typeof useSaleForm>
