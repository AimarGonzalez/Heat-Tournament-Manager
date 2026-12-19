import type { ColumnKind, TableDef } from './table'

export type Cell = string | number | boolean | Date | null | undefined
export type DateFormatter = (date: Date, pattern: string) => string

const DATE_PATTERN = 'yyyy-MM-dd'
const TIME_PATTERN = 'HH:mm'

const isEmpty = (cell: Cell): boolean => cell === '' || cell === null || cell === undefined

const asText = (cell: Cell): string => (isEmpty(cell) ? '' : String(cell).trim())

const asInt = (cell: Cell): number | null => {
  if (isEmpty(cell)) return null
  const value = typeof cell === 'number' ? cell : Number(String(cell).trim())
  return Number.isFinite(value) ? Math.trunc(value) : null
}

const asBool = (cell: Cell): boolean =>
  typeof cell === 'boolean' ? cell : String(cell ?? '').trim().toLowerCase() === 'true'

const formatted = (cell: Cell, pattern: string, format: DateFormatter): string =>
  cell instanceof Date ? format(cell, pattern) : asText(cell)

const TEXT_TIME = /^(\d{1,2}):(\d{2})(?::\d{2})?$/

const asTime = (cell: Cell, format: DateFormatter): string => {
  if (cell instanceof Date) return format(cell, TIME_PATTERN)
  const text = asText(cell)
  const match = TEXT_TIME.exec(text)
  return match === null ? text : `${match[1]!.padStart(2, '0')}:${match[2]}`
}

const asTimestamp = (cell: Cell): string =>
  cell instanceof Date ? cell.toISOString() : asText(cell)

export const decodeCell = (kind: ColumnKind, cell: Cell, format: DateFormatter): unknown => {
  switch (kind) {
    case 'text':
      return asText(cell)
    case 'nullableText':
      return isEmpty(cell) ? null : asText(cell)
    case 'int':
      return asInt(cell) ?? 0
    case 'nullableInt':
      return asInt(cell)
    case 'bool':
      return asBool(cell)
    case 'date':
      return formatted(cell, DATE_PATTERN, format)
    case 'time':
      return asTime(cell, format)
    case 'timestamp':
      return asTimestamp(cell)
    case 'nullableTimestamp':
      return isEmpty(cell) ? null : asTimestamp(cell)
  }
}

export const encodeCell = (kind: ColumnKind, value: unknown): Cell => {
  if (value === null || value === undefined) return ''
  switch (kind) {
    case 'int':
    case 'nullableInt':
      return Number(value)
    case 'bool':
      return value === true
    default:
      return String(value)
  }
}

export const decodeRow = <T>(
  table: TableDef<T>,
  header: readonly string[],
  cells: readonly Cell[],
  format: DateFormatter,
): T => {
  const entries = (Object.entries(table.columns) as [string, ColumnKind][]).map(
    ([column, kind]) => {
      const index = header.indexOf(column)
      return [column, decodeCell(kind, index === -1 ? '' : cells[index], format)] as const
    },
  )
  return Object.fromEntries(entries) as T
}

export const encodeRow = <T>(table: TableDef<T>, header: readonly string[], row: T): Cell[] =>
  header.map((column) => {
    const kind = (table.columns as Record<string, ColumnKind | undefined>)[column]
    return kind === undefined ? '' : encodeCell(kind, (row as Record<string, unknown>)[column])
  })

export const isBlankRow = (cells: readonly Cell[]): boolean => cells.every(isEmpty)
