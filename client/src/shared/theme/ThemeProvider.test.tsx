import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ThemeProvider, useForcedTheme, useTheme } from './ThemeProvider'

const isDark = () => document.documentElement.classList.contains('dark')

function Toggle() {
  const { toggle } = useTheme()
  return (
    <button type="button" onClick={toggle}>
      Theme
    </button>
  )
}

function AlwaysDark() {
  useForcedTheme('dark')
  return null
}

describe('ThemeProvider', () => {
  it('starts light and remembers the chosen theme', () => {
    render(
      <ThemeProvider>
        <Toggle />
      </ThemeProvider>
    )
    expect(isDark()).toBe(false)

    fireEvent.click(screen.getByRole('button'))
    expect(isDark()).toBe(true)
    expect(localStorage.getItem('bms-theme')).toBe('dark')
  })

  it('forces a theme only while its page is shown', () => {
    const { rerender } = render(
      <ThemeProvider>
        <AlwaysDark />
      </ThemeProvider>
    )
    expect(isDark()).toBe(true)

    rerender(<ThemeProvider>{null}</ThemeProvider>)
    expect(isDark()).toBe(false)
  })
})
