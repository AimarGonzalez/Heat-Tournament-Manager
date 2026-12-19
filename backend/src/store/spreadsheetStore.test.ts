import { describe, expect, it } from 'vitest'
import type { Cell } from './codec'
import { createSpreadsheetStore } from './spreadsheetStore'
import { defineTable } from './table'

type Item = { id: string; value: number; done: boolean }
const items = defineTable<Item>('Items', { id: 'text', value: 'int', done: 'bool' })

const fakeSheet = (grid: Cell[][]) => ({
  getDataRange: () => ({ getValues: () => grid.map((r) => [...r]) }),
  appendRow: (row: Cell[]) => void grid.push(row),
  deleteRow: (row: number) => void grid.splice(row - 1, 1),
  getRange: (row: number, column: number) => ({
    setValue: (value: Cell) => {
      grid[row - 1]![column - 1] = value
    },
  }),
})

const setup = (grid: Cell[][]) => {
  const sheet = fakeSheet(grid)
  const spreadsheet = { getSheetByName: (n: string) => (n === 'Items' ? sheet : null) }
  const calls: string[] = []
  const lockService = {
    getScriptLock: () => ({
      waitLock: () => void calls.push('lock'),
      releaseLock: () => void calls.push('release'),
    }),
  }
  const store = createSpreadsheetStore(
    spreadsheet as never,
    () => '',
    lockService as never,
  )
  return { store, calls }
}

describe('createSpreadsheetStore', () => {
  const header: Cell[] = ['done', 'id', 'value']

  it('reads rows by header name and skips blank rows', () => {
    const { store } = setup([header, [true, 'a', 1], ['', '', ''], [false, 'b', '2']])
    expect(store.readAll(items)).toEqual([
      { id: 'a', value: 1, done: true },
      { id: 'b', value: 2, done: false },
    ])
  })

  it('appends a row following the header order', () => {
    const grid: Cell[][] = [header]
    setup(grid).store.append(items, { id: 'a', value: 3, done: true })
    expect(grid[1]).toEqual([true, 'a', 3])
  })

  it('updates only the patched columns of matching rows', () => {
    const grid: Cell[][] = [header, [false, 'a', 1], [false, 'b', 2]]
    const count = setup(grid).store.update(items, (r) => r.id === 'b', { done: true })
    expect(count).toBe(1)
    expect(grid[2]).toEqual([true, 'b', 2])
    expect(grid[1]).toEqual([false, 'a', 1])
  })

  it('removes matching rows bottom-up so row numbers stay valid', () => {
    const grid: Cell[][] = [header, [false, 'a', 1], [false, 'b', 2], [true, 'c', 3], [false, 'd', 4]]
    const count = setup(grid).store.remove(items, (r) => r.value % 2 === 0)
    expect(count).toBe(2)
    expect(grid).toEqual([header, [false, 'a', 1], [true, 'c', 3]])
  })

  it('fails with a clear error when the sheet is missing', () => {
    const store = createSpreadsheetStore(
      { getSheetByName: () => null } as never,
      () => '',
      {} as never,
    )
    expect(() => store.readAll(items)).toThrow('Missing sheet: Items')
  })

  it('releases the script lock even if the action throws', () => {
    const { store, calls } = setup([header])
    expect(() =>
      store.withLock(() => {
        throw new Error('boom')
      }),
    ).toThrow('boom')
    expect(calls).toEqual(['lock', 'release'])
  })
})
