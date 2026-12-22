import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from './Modal'
import { SearchSelect } from './SearchSelect'

const options = [{ value: 'a', label: 'Alpha' }]

describe('Modal', () => {
  it('takes the focus and closes on Escape', () => {
    const onClose = vi.fn()
    render(
      <Modal open onClose={onClose} title="Edit part">
        <input aria-label="Name" />
      </Modal>
    )
    const dialog = screen.getByRole('dialog', { name: 'Edit part' })
    expect(dialog.contains(document.activeElement)).toBe(true)

    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('stays open when Escape only closes a dropdown inside it', () => {
    const onClose = vi.fn()
    render(
      <Modal open onClose={onClose} title="Edit part">
        <SearchSelect value="" onChange={vi.fn()} options={options} placeholder="Vendor" />
      </Modal>
    )
    const box = screen.getByRole('combobox')
    fireEvent.focus(box)
    fireEvent.keyDown(box, { key: 'Escape' })

    expect(onClose).not.toHaveBeenCalled()
    expect(screen.queryByRole('listbox')).toBeNull()
  })
})
