import { useEffect, useRef } from 'react'

// Dialogs can open on top of each other; Escape reaches only the last one
const listening: symbol[] = []

/** Calls the handler when Escape is pressed and nothing opened later is listening */
export function useEscape(onEscape: () => void, active = true) {
  const handler = useRef(onEscape)
  handler.current = onEscape

  useEffect(() => {
    if (!active) return
    const id = Symbol('dialog')
    listening.push(id)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && listening[listening.length - 1] === id) handler.current()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      listening.splice(listening.indexOf(id), 1)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [active])
}
