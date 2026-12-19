import { groupResultsByRace } from './groupResults'

const result = (raceNumber: number, tableNumber: number, position: number) => ({
  raceNumber,
  tableNumber,
  position,
})

describe('groupResultsByRace', () => {
  it('groups by race then table and orders by position', () => {
    const grouped = groupResultsByRace([result(2, 1, 1), result(1, 2, 2), result(1, 2, 1), result(1, 1, 1)])

    expect(grouped.map((race) => race.raceNumber)).toEqual([1, 2])
    expect(grouped[0]?.tables.map((table) => table.tableNumber)).toEqual([1, 2])
    expect(grouped[0]?.tables[1]?.results.map((r) => r.position)).toEqual([1, 2])
  })

  it('returns nothing when there are no results', () => {
    expect(groupResultsByRace([])).toEqual([])
  })
})
