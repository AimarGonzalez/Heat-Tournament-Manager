import { describe, expect, it } from 'vitest'
import { decodeCell, decodeRow, encodeCell, encodeRow } from './codec'
import { defineTable } from './table'

const utcFormat = (date: Date, pattern: string): string =>
  pattern === 'yyyy-MM-dd' ? date.toISOString().slice(0, 10) : date.toISOString().slice(11, 16)

type Row = { id: string; n: number; opt: number | null; flag: boolean; day: string; at: string | null }
const table = defineTable<Row>('T', {
  id: 'text',
  n: 'int',
  opt: 'nullableInt',
  flag: 'bool',
  day: 'date',
  at: 'nullableTimestamp',
})

describe('decodeCell', () => {
  it('trims text and maps empty cells to empty string or null', () => {
    expect(decodeCell('text', '  hi ', utcFormat)).toBe('hi')
    expect(decodeCell('text', null, utcFormat)).toBe('')
    expect(decodeCell('nullableText', '', utcFormat)).toBeNull()
  })

  it('reads numbers from numbers and numeric strings, empty as null', () => {
    expect(decodeCell('int', '7', utcFormat)).toBe(7)
    expect(decodeCell('nullableInt', 3, utcFormat)).toBe(3)
    expect(decodeCell('nullableInt', '', utcFormat)).toBeNull()
    expect(decodeCell('nullableInt', 'abc', utcFormat)).toBeNull()
  })

  it('reads booleans from checkbox values and text', () => {
    expect(decodeCell('bool', true, utcFormat)).toBe(true)
    expect(decodeCell('bool', 'TRUE', utcFormat)).toBe(true)
    expect(decodeCell('bool', false, utcFormat)).toBe(false)
    expect(decodeCell('bool', '', utcFormat)).toBe(false)
  })

  it('formats Date cells as date, time and ISO timestamp, and keeps text as is', () => {
    const date = new Date('2027-02-01T18:30:00.000Z')
    expect(decodeCell('date', date, utcFormat)).toBe('2027-02-01')
    expect(decodeCell('time', date, utcFormat)).toBe('18:30')
    expect(decodeCell('timestamp', date, utcFormat)).toBe('2027-02-01T18:30:00.000Z')
    expect(decodeCell('date', '2027-02-01', utcFormat)).toBe('2027-02-01')
    expect(decodeCell('nullableTimestamp', '', utcFormat)).toBeNull()
  })
})

describe('decodeCell time and date from text', () => {
  it('keeps plain-text times and normalizes single-digit hours and seconds', () => {
    expect(decodeCell('time', '18:00', utcFormat)).toBe('18:00')
    expect(decodeCell('time', '9:30', utcFormat)).toBe('09:30')
    expect(decodeCell('time', '21:00:00', utcFormat)).toBe('21:00')
    expect(decodeCell('time', '', utcFormat)).toBe('')
  })

  it('reads a date written as text and one auto-converted by Sheets to a Date', () => {
    expect(decodeCell('date', '2027-02-01', utcFormat)).toBe('2027-02-01')
    expect(decodeCell('date', new Date('2027-02-01T00:00:00.000Z'), utcFormat)).toBe('2027-02-01')
  })
})

describe('encodeCell', () => {
  it('writes null as empty cell, numbers as numbers and booleans as booleans', () => {
    expect(encodeCell('nullableInt', null)).toBe('')
    expect(encodeCell('int', 4)).toBe(4)
    expect(encodeCell('bool', true)).toBe(true)
    expect(encodeCell('text', 'x')).toBe('x')
  })
})

describe('row codec', () => {
  const header = ['at', 'id', 'extra', 'n', 'opt', 'flag', 'day']

  it('decodes by header name regardless of column order and ignores unknown columns', () => {
    const cells = ['', 'a', 'zzz', 2, '', true, new Date('2027-03-04T00:00:00.000Z')]
    expect(decodeRow(table, header, cells, utcFormat)).toEqual({
      id: 'a',
      n: 2,
      opt: null,
      flag: true,
      day: '2027-03-04',
      at: null,
    })
  })

  it('treats a column missing from the header as empty', () => {
    expect(decodeRow(table, ['id'], ['a'], utcFormat)).toMatchObject({ id: 'a', n: 0, opt: null })
  })

  it('encodes a row following the header order, leaving unknown columns empty', () => {
    const row: Row = { id: 'a', n: 2, opt: null, flag: false, day: '2027-03-04', at: null }
    expect(encodeRow(table, header, row)).toEqual(['', 'a', '', 2, '', false, '2027-03-04'])
  })
})
