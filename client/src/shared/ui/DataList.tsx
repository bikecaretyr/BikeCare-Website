import type { ReactNode } from 'react'
import { activatable } from './activate'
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
        <div
          className={`grid grid-cols-1 gap-2 ${layout === 'auto' ? 'sm:grid-cols-2 md:hidden' : 'lg:grid-cols-2 2xl:grid-cols-3'}`}
        >
          {rows.map(row => (
            <div
              key={rowKey(row)}
              {...activatable(click(row))}
              {...(onRowClick && { role: 'button' })}
              className={`card min-w-0 p-3 ${onRowClick ? 'cursor-pointer transition-colors hover:border-brand/60' : ''}`}
            >
              {card(row)}
            </div>
          ))}
        </div>
      )}
    </>
  )
}
