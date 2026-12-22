import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SearchSelect } from './SearchSelect'

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Bravo' },
  { value: 'c', label: 'Charlie' },
]

function setup() {
  const onChange = vi.fn()
  render(<SearchSelect value="" onChange={onChange} options={options} placeholder="Vendor" />)
  const box = screen.getByRole('combobox')
  fireEvent.focus(box)
  return { box, onChange }
}

describe('SearchSelect', () => {
  it('picks with the arrow keys and Enter', () => {
    const { box, onChange } = setup()
    fireEvent.keyDown(box, { key: 'ArrowDown' })
    fireEvent.keyDown(box, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('narrows the choices to what was typed', () => {
    const { box, onChange } = setup()
    fireEvent.change(box, { target: { value: 'char' } })
    expect(screen.getAllByRole('option')).toHaveLength(1)

    fireEvent.keyDown(box, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledWith('c')
  })
})
