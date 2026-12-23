import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

export interface SearchSelectProps {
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

/** Opening, filtering and keyboard control of a SearchSelect */
export function useSearchSelect({ options, onChange, onSearch }: SearchSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [index, setIndex] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  const shown = onSearch ? options : options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()))
  const active = Math.min(index, shown.length - 1)

  const close = () => {
    setOpen(false)
    setSearch('')
    onSearch?.('')
  }
  const type = (text: string) => {
    setOpen(true)
    setIndex(0)
    setSearch(text)
    onSearch?.(text)
  }
  const pick = (value: string) => {
    onChange(value)
    close()
  }

  const closeRef = useRef(close)
  closeRef.current = close
  useEffect(() => {
    if (!open) return
    const closeOnOutsideClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) closeRef.current()
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    return () => document.removeEventListener('mousedown', closeOnOutsideClick)
  }, [open])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Tab' || (event.key === 'Escape' && open)) return close()
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) return setOpen(true)
      const step = event.key === 'ArrowDown' ? 1 : -1
      setIndex(shown.length ? (active + step + shown.length) % shown.length : 0)
    }
    if (event.key === 'Enter' && open) {
      event.preventDefault()
      if (shown[active]) pick(shown[active].value)
    }
  }

  const box = ref.current?.getBoundingClientRect()
  return { ref, open, search, shown, active, box, show: () => setOpen(true), type, pick, onKeyDown }
}
