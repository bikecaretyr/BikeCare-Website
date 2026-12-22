import { useEffect, useRef, useState } from 'react'

interface SearchSelectProps {
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
  className?: string
  /** Set when the options come from the server: they are then shown as given */
  onSearch?: (text: string) => void
  loading?: boolean
  /** Label of the chosen value when it is no longer among the options */
  selectedLabel?: string
}

export function SearchSelect(props: SearchSelectProps) {
  const { value, onChange, options, placeholder = 'Search...', className = '', onSearch, loading } = props
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  const type = (text: string) => {
    setSearch(text)
    onSearch?.(text)
  }

  useEffect(() => {
    if (!open) return
    const closeOnOutsideClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
        setSearch('')
        onSearch?.('')
      }
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    return () => document.removeEventListener('mousedown', closeOnOutsideClick)
  }, [open, onSearch])

  const shown = onSearch ? options : options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()))
  const selected = value ? (options.find(o => o.value === value)?.label ?? props.selectedLabel) : undefined
  const box = ref.current?.getBoundingClientRect()

  return (
    <div ref={ref} className={`relative ${className}`}>
      <input
        type="text"
        className={`input text-xs w-full pr-7 transition-all ${
          selected
            ? 'bg-green-500/10 border-green-500/40 text-green-400 font-medium'
            : 'bg-surface border-border text-gray-400'
        }`}
        placeholder={selected ?? placeholder}
        value={search}
        onChange={e => type(e.target.value)}
        onFocus={() => setOpen(true)}
        autoComplete="off"
      />
      <div
        className={`absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-xs transition-colors ${
          selected ? 'text-green-400' : 'text-gray-500'
        }`}
      >
        ▼
      </div>
      {open && box && (
        <div
          className="fixed z-[9999] bg-surface border border-border rounded-lg shadow-xl max-h-60 overflow-auto min-w-[200px]"
          style={{ top: box.bottom + 4, left: box.left, width: box.width }}
        >
          {shown.length === 0 ? (
            <div className="px-3 py-2 text-xs text-gray-500">{loading ? 'Searching...' : 'No matches'}</div>
          ) : (
            shown.map(o => (
              <div
                key={o.value}
                className={`px-3 py-2 text-xs cursor-pointer transition-colors ${
                  o.value === value
                    ? 'bg-green-500/20 text-green-300 font-semibold'
                    : 'text-gray-200 hover:bg-surface-2'
                }`}
                onClick={() => {
                  onChange(o.value)
                  type('')
                  setOpen(false)
                }}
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
