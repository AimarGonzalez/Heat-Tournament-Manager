import { decodeRow, encodeCell, encodeRow, isBlankRow, type Cell, type DateFormatter } from './codec'
import type { ColumnKind, TableDef, TableStore } from './table'

const LOCK_TIMEOUT_MS = 20000

export const createSpreadsheetStore = (
  spreadsheet: GoogleAppsScript.Spreadsheet.Spreadsheet,
  format: DateFormatter,
  lockService: GoogleAppsScript.Lock.LockService,
): TableStore => {
  const sheetOf = (name: string): GoogleAppsScript.Spreadsheet.Sheet => {
    const sheet = spreadsheet.getSheetByName(name)
    if (sheet === null) throw new Error(`Missing sheet: ${name}`)
    return sheet
  }

  const readGrid = (name: string): { header: string[]; rows: Cell[][] } => {
    const [header = [], ...rows] = sheetOf(name).getDataRange().getValues() as Cell[][]
    return { header: header.map((cell) => String(cell).trim()), rows }
  }

  return {
    readAll: <T>(table: TableDef<T>) => {
      const { header, rows } = readGrid(table.name)
      return rows.filter((cells) => !isBlankRow(cells)).map((cells) => decodeRow(table, header, cells, format))
    },
    append: <T>(table: TableDef<T>, row: T) => {
      const { header } = readGrid(table.name)
      sheetOf(table.name).appendRow(encodeRow(table, header, row))
    },
    update: <T>(table: TableDef<T>, matches: (row: T) => boolean, patch: Partial<T>) => {
      const { header, rows } = readGrid(table.name)
      const sheet = sheetOf(table.name)
      const patched = Object.entries(patch) as [string, unknown][]
      return rows.reduce((count, cells, index) => {
        if (isBlankRow(cells) || !matches(decodeRow(table, header, cells, format))) return count
        patched.forEach(([column, value]) => {
          const columnIndex = header.indexOf(column)
          const kind = (table.columns as Record<string, ColumnKind | undefined>)[column]
          if (columnIndex !== -1 && kind !== undefined) {
            sheet.getRange(index + 2, columnIndex + 1).setValue(encodeCell(kind, value))
          }
        })
        return count + 1
      }, 0)
    },
    remove: <T>(table: TableDef<T>, matches: (row: T) => boolean) => {
      const { header, rows } = readGrid(table.name)
      const sheet = sheetOf(table.name)
      const doomed = rows.flatMap((cells, index) =>
        !isBlankRow(cells) && matches(decodeRow(table, header, cells, format)) ? [index + 2] : [],
      )
      ;[...doomed].reverse().forEach((rowNumber) => sheet.deleteRow(rowNumber))
      return doomed.length
    },
    withLock: (action) => {
      const lock = lockService.getScriptLock()
      lock.waitLock(LOCK_TIMEOUT_MS)
      try {
        return action()
      } finally {
        lock.releaseLock()
      }
    },
  }
}
