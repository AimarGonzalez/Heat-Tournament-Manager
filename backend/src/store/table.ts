export type ColumnKind =
  | 'text'
  | 'nullableText'
  | 'int'
  | 'nullableInt'
  | 'bool'
  | 'date'
  | 'time'
  | 'timestamp'
  | 'nullableTimestamp'

export type TableDef<T> = {
  readonly name: string
  readonly columns: { readonly [K in keyof T & string]-?: ColumnKind }
}

export const defineTable = <T>(
  name: string,
  columns: { readonly [K in keyof T & string]-?: ColumnKind },
): TableDef<T> => ({ name, columns })

export interface TableStore {
  readAll<T>(table: TableDef<T>): readonly T[]
  append<T>(table: TableDef<T>, row: T): void
  update<T>(table: TableDef<T>, matches: (row: T) => boolean, patch: Partial<T>): number
  remove<T>(table: TableDef<T>, matches: (row: T) => boolean): number
  withLock<R>(action: () => R): R
}
