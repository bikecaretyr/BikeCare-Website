import type { KeyboardEvent } from 'react'

/** Lets a clickable row or card be reached and opened from the keyboard */
export function activatable(onClick?: () => void) {
  if (!onClick) return {}
  return {
    onClick,
    tabIndex: 0,
    onKeyDown: (event: KeyboardEvent) => {
      // Keys pressed on a button inside the row belong to that button
      if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return
      event.preventDefault()
      onClick()
    },
  }
}
