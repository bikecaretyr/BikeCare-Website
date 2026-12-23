import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DataList } from './DataList'

interface Row {
  id: string
  name: string
}

const rows: Row[] = [{ id: '1', name: 'Brake shoe' }]

function setup() {
  const onRowClick = vi.fn()
  const onButton = vi.fn()
  render(
    <DataList
      rows={rows}
      rowKey={row => row.id}
      columns={[{ header: 'Part', cell: row => row.name }]}
      card={row => (
        <button type="button" onClick={onButton}>
          Order {row.name}
        </button>
      )}
      onRowClick={onRowClick}
    />
  )
  return { onRowClick, onButton }
}

describe('DataList', () => {
  it('has a table for wide screens and cards for phones', () => {
    setup()
    expect(within(screen.getByRole('table')).getByText('Brake shoe')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Order Brake shoe' })).toBeTruthy()
  })

  it('opens a row from the keyboard, but not when a button inside it is used', () => {
    const { onRowClick } = setup()
    const card = screen.getByRole('button', { name: 'Order Brake shoe' }).parentElement!
    fireEvent.keyDown(card, { key: 'Enter' })
    expect(onRowClick).toHaveBeenCalledWith(rows[0])

    onRowClick.mockClear()
    fireEvent.keyDown(screen.getByRole('button', { name: 'Order Brake shoe' }), { key: 'Enter' })
    expect(onRowClick).not.toHaveBeenCalled()
  })
})
