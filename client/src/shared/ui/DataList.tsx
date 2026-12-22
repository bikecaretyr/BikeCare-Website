import type { ReactNode } from 'react'
import { Table } from './Table'
import { Td } from './Td'
import { Tr } from './Tr'

interface DataListProps<T> {
  rows: T[]
  rowKey: (row: T) => string
  columns: { header: string; cell: (row: T) => ReactNode; className?: string }[]
  card: (row: T) => ReactNode
  onRowClick?: (row: T) => void
  layout?: 'auto' | 'table' | 'cards'
}

/** Table on wide screens, cards on phones */
export function DataList<T>({ rows, rowKey, columns, card, onRowClick, layout = 'auto' }: DataListProps<T>) {
  const click = (row: T) => onRowClick && (() => onRowClick(row))

  return (
    <>
      {layout !== 'cards' && (
        <div className={layout === 'auto' ? 'hidden md:block' : ''}>
          <Table headers={columns.map(c => c.header)} empty={rows.length === 0}>
            {rows.map(row => (
              <Tr key={rowKey(row)} onClick={click(row)}>
                {columns.map(c => (
                  <Td key={c.header} className={c.className}>
                    {c.cell(row)}
                  </Td>
                ))}
              </Tr>
            ))}
          </Table>
        </div>
      )}
      {layout !== 'table' && (
        <div className={`space-y-2 ${layout === 'auto' ? 'md:hidden' : ''}`}>
          {rows.map(row => (
            <div
              key={rowKey(row)}
              onClick={click(row)}
              className={`card p-3 ${onRowClick ? 'cursor-pointer hover:border-amber/40 transition-colors' : ''}`}
            >
              {card(row)}
            </div>
          ))}
        </div>
      )}
    </>
  )
}
