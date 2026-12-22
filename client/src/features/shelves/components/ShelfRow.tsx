import { useState, type FormEvent } from 'react'
import { useSave } from '@/shared/api/useSave'
import { renameShelf, type Shelf } from '../api'

const button = 'px-2 py-1 text-[10px]'

export function ShelfRow({ shelf, onRemove }: { shelf: Shelf; onRemove: () => void }) {
  const [name, setName] = useState<string | null>(null)
  const rename = useSave({
    mutationFn: (to: string) => renameShelf(shelf._id, to),
    invalidates: ['shelves', 'parts'],
    success: data => data.message,
    onSuccess: () => setName(null),
  })

  if (name === null) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0 break-words">
          <span className="font-semibold text-sm text-brand-ink">{shelf.name}</span>
          <span className="ml-2 text-xs text-subtle">
            {shelf.parts} {shelf.parts === 1 ? 'part' : 'parts'}
          </span>
        </div>
        <button type="button" className={`btn-outline ${button}`} onClick={() => setName(shelf.name)}>
          Rename
        </button>
        <button type="button" className={`btn-danger ${button}`} onClick={onRemove}>
          Remove
        </button>
      </div>
    )
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (name.trim() === shelf.name) setName(null)
    else rename.mutate(name)
  }

  return (
    <form className="flex items-center gap-2" onSubmit={submit}>
      <input
        className="input uppercase text-xs flex-1 min-w-0"
        aria-label={`New name for ${shelf.name}`}
        autoFocus
        maxLength={40}
        value={name}
        onChange={e => setName(e.target.value.toUpperCase())}
      />
      <button type="submit" className={`btn-primary ${button}`} disabled={rename.isPending || !name.trim()}>
        Save
      </button>
      <button type="button" className={`btn-outline ${button}`} onClick={() => setName(null)}>
        Cancel
      </button>
    </form>
  )
}
