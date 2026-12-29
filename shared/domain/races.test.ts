import { describe, expect, it } from 'vitest'
import { isRaceFinished, nextRace } from './races'
import type { Championship, ChampionshipDate, RaceResult, TableAssignment } from './types'

const championship: Championship = {
  championshipId: 'C1',
  seasonId: 'S1',
  name: 'Test',
  status: 'in_progress',
  raceCount: 3,
  tableCount: 2,
  startedAt: null,
  closedAt: null,
  closedBy: null,
  forcedClose: false,
}

const seat = (playerId: string, tableNumber: number | null): TableAssignment => ({
  championshipId: 'C1',
  playerId,
  tableNumber,
})

const result = (raceNumber: number, playerId: string): RaceResult => ({
  championshipId: 'C1',
  raceNumber,
  playerId,
  tableNumber: 1,
  position: 1,
  updatedBy: 'P0001',
  updatedAt: '2026-01-01T00:00:00Z',
})

const date = (eventId: string, day: string, championshipId = 'C1'): ChampionshipDate => ({
  eventId,
  championshipId,
  date: day,
  startTime: '18:00',
  endTime: '22:00',
  locationId: 'L1',
  circuit: 'Monza',
})

const seated = [seat('A', 1), seat('B', 2)]

describe('isRaceFinished', () => {
  it('is finished when every seated player has a position', () => {
    expect(isRaceFinished(1, seated, [result(1, 'A'), result(1, 'B')])).toBe(true)
  })

  it('is not finished when a seated player has no position', () => {
    expect(isRaceFinished(1, seated, [result(1, 'A')])).toBe(false)
  })

  it('ignores results of other races', () => {
    expect(isRaceFinished(1, seated, [result(2, 'A'), result(2, 'B')])).toBe(false)
  })

  it('ignores players on the bench', () => {
    expect(isRaceFinished(1, [...seated, seat('C', null)], [result(1, 'A'), result(1, 'B')])).toBe(true)
  })

  it('is not finished when nobody is seated', () => {
    expect(isRaceFinished(1, [seat('C', null)], [])).toBe(false)
    expect(isRaceFinished(1, [], [])).toBe(false)
  })
})

describe('nextRace', () => {
  const dates = [date('D2', '2026-03-10'), date('D1', '2026-03-01'), date('D3', '2026-02-01')]

  it('returns race 1 when nothing is finished', () => {
    expect(nextRace(championship, seated, [], dates, '2026-03-01')?.raceNumber).toBe(1)
  })

  it('skips finished races regardless of input order', () => {
    const results = [result(2, 'B'), result(1, 'A'), result(2, 'A'), result(1, 'B')]
    expect(nextRace(championship, seated, results, dates, '2026-03-01')?.raceNumber).toBe(3)
  })

  it('returns the first unfinished race even if a later one is finished', () => {
    const results = [result(2, 'A'), result(2, 'B')]
    expect(nextRace(championship, seated, results, dates, '2026-03-01')?.raceNumber).toBe(1)
  })

  it('returns null when all races are finished', () => {
    const results = [1, 2, 3].flatMap((n) => [result(n, 'A'), result(n, 'B')])
    expect(nextRace(championship, seated, results, dates, '2026-03-01')).toBeNull()
  })

  it('picks the first date on or after today', () => {
    expect(nextRace(championship, seated, [], dates, '2026-03-01')?.date?.eventId).toBe('D1')
    expect(nextRace(championship, seated, [], dates, '2026-03-02')?.date?.eventId).toBe('D2')
  })

  it('returns a null date when no date is today or later', () => {
    expect(nextRace(championship, seated, [], dates, '2026-04-01')).toEqual({ raceNumber: 1, date: null })
  })

  it('returns a null date when there are no dates', () => {
    expect(nextRace(championship, seated, [], [], '2026-03-01')?.date).toBeNull()
  })

  it('ignores dates of other championships', () => {
    const other = [date('X', '2026-03-01', 'C2')]
    expect(nextRace(championship, seated, [], other, '2026-03-01')?.date).toBeNull()
  })

  it('returns null for a championship without races', () => {
    expect(nextRace({ ...championship, raceCount: 0 }, seated, [], dates, '2026-03-01')).toBeNull()
  })
})
