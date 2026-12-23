import { ChevronDown } from 'lucide-react'
import { useId } from 'react'
import { useSearchSelect, type SearchSelectProps } from './useSearchSelect'

export function SearchSelect(props: SearchSelectProps) {
  const { value, placeholder = 'Search...', className = '', loading } = props
  const listId = useId()
  const { ref, open, search, shown, active, box, show, type, pick, onKeyDown } = useSearchSelect(props)
  const selected = value ? (props.options.find(o => o.value === value)?.label ?? props.selectedLabel) : undefined

  return (
    <div ref={ref} className={`relative ${className}`}>
      <input
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && shown[active] ? `${listId}-${active}` : undefined}
        aria-label={selected ? `${placeholder} ${selected}` : placeholder}
        className={`input w-full pr-8 ${selected ? 'border-success/60 font-medium placeholder:text-success' : ''}`}
        placeholder={selected ?? placeholder}
        value={search}
        onChange={e => type(e.target.value)}
        onFocus={show}
        onClick={show}
        onKeyDown={onKeyDown}
        autoComplete="off"
      />
      <ChevronDown
        size={16}
        aria-hidden
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-subtle"
      />
      {open && box && (
        <div
          id={listId}
          role="listbox"
          className="fixed z-[9999] max-h-60 min-w-[200px] overflow-auto rounded-lg border border-border bg-surface shadow-pop"
          style={{ top: box.bottom + 4, left: box.left, width: box.width }}
        >
          {shown.length === 0 ? (
            <div className="px-3 py-2.5 text-sm text-subtle">{loading ? 'Searching...' : 'No matches'}</div>
          ) : (
            shown.map((o, i) => (
              <div
                key={o.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={o.value === value}
                ref={i === active ? node => node?.scrollIntoView?.({ block: 'nearest' }) : undefined}
                className={`cursor-pointer px-3 py-2.5 text-sm ${i === active ? 'bg-surface-3' : 'hover:bg-surface-2'} ${o.value === value ? 'font-semibold text-success' : 'text-fg'}`}
                // Keeps the focus in the box
                onMouseDown={e => e.preventDefault()}
                onClick={() => pick(o.value)}
              >
                {o.label}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
