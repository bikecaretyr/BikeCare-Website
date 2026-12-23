import { Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useDebounced } from '../hooks/useDebounced'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

/** Text box that reports what was typed once typing pauses. `value` is only its starting text. */
export function SearchInput({ value, onChange, placeholder = 'Search...', className = '' }: SearchInputProps) {
  const [text, setText] = useState(value)
  const debounced = useDebounced(text)
  const report = useRef(onChange)
  report.current = onChange

  useEffect(() => report.current(debounced), [debounced])

  return (
    <div className={`relative ${className}`}>
      <Search
        size={16}
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
      />
      <input
        type="search"
        className="input pl-9"
        placeholder={placeholder}
        aria-label={placeholder}
        value={text}
        onChange={e => setText(e.target.value)}
      />
    </div>
  )
}
