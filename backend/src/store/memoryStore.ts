import type { TableDef, TableStore } from './table'

type Tables = Readonly<Record<string, readonly unknown[]>>

export const createMemoryStore = (initial: Tables = {}): TableStore & {
  readonly snapshot: () => Tables
} => {
  let tables: Tables = initial

  const rowsOf = <T>(table: TableDef<T>): readonly T[] => (tables[table.name] ?? []) as readonly T[]

  return {
    readAll: <T>(table: TableDef<T>) => rowsOf(table).map((row) => ({ ...row })),
    append: <T>(table: TableDef<T>, row: T) => {
      tables = { ...tables, [table.name]: [...rowsOf(table), { ...row }] }
    },
    update: <T>(table: TableDef<T>, matches: (row: T) => boolean, patch: Partial<T>) => {
      const rows = rowsOf(table)
      const updated = rows.map((row) => (matches(row) ? { ...row, ...patch } : row))
      tables = { ...tables, [table.name]: updated }
      return rows.filter(matches).length
    },
    remove: <T>(table: TableDef<T>, matches: (row: T) => boolean) => {
      const rows = rowsOf(table)
      tables = { ...tables, [table.name]: rows.filter((row) => !matches(row)) }
      return rows.filter(matches).length
    },
    withLock: (action) => action(),
    snapshot: () => tables,
  }
}
