import { useId } from 'react'
import { useErrorToast } from '@/shared/hooks/useErrorToast'
import { useShelves } from '../queries'

interface ShelfFieldProps {
  branchId?: string
  value: string
  onChange: (shelf: string) => void
}

/** Offers the branch's shelves; a name not among them joins the list when the part is saved */
export function ShelfField({ branchId, value, onChange }: ShelfFieldProps) {
  const id = useId()
  const { data: shelves, error } = useShelves(branchId)
  useErrorToast(error)
  const typed = value.trim().replace(/\s+/g, ' ')
  const isNew = !!typed && !!shelves && !shelves.some(shelf => shelf.name === typed)

  return (
    <div>
      <label className="form-label" htmlFor={id}>
        Shelf
      </label>
      <input
        id={id}
        className="input uppercase"
        list={`${id}-shelves`}
        maxLength={40}
        autoComplete="off"
        placeholder="Pick or type a new one"
        value={value}
        onChange={e => onChange(e.target.value.toUpperCase())}
      />
      <datalist id={`${id}-shelves`}>
        {shelves?.map(shelf => (
          <option key={shelf._id} value={shelf.name} />
        ))}
      </datalist>
      {isNew && <p className="mt-1 text-xs text-brand-ink">New shelf, will be added to the list</p>}
    </div>
  )
}
