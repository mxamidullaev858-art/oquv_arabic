'use client'

import { useMemo } from 'react'

interface VirtualTableProps<T> {
  data: T[]
  columns: {
    key: string
    label: string
    render?: (value: any, item: T) => React.ReactNode
  }[]
  rowHeight?: number
  visibleRows?: number
  onRowClick?: (item: T) => void
}

export function VirtualTable<T extends { id?: string }>({
  data,
  columns,
  rowHeight = 50,
  visibleRows = 20,
  onRowClick
}: VirtualTableProps<T>) {
  const containerHeight = rowHeight * visibleRows

  return (
    <div style={{ height: containerHeight, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: '8px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ position: 'sticky', top: 0, zIndex: 10 }}>
          <tr>
            {columns.map(col => (
              <th key={col.key} style={{ padding: '12px', textAlign: 'left' }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, idx) => (
            <tr
              key={idx}
              onClick={() => onRowClick?.(item)}
              style={{
                height: rowHeight,
                cursor: onRowClick ? 'pointer' : 'default',
                borderBottom: '1px solid var(--border)'
              }}
            >
              {columns.map(col => (
                <td key={`${idx}-${col.key}`} style={{ padding: '12px' }}>
                  {col.render ? col.render((item as any)[col.key], item) : (item as any)[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
