import { describe, expect, it } from 'vitest'
import { selectHomeChampionship } from './championships'
import type { Championship, ChampionshipDate } from './types'

const championship = (id: string, status: Championship['status'] = 'published'): Championship => ({
  championshipId: id,
  seasonId: '2027',
  name: id,
  status,
  raceCount: 3,
  tableCount: 2,
  startedAt: null,
  closedAt: null,
  closedBy: null,
  forcedClose: false,
})

const dateOf = (championshipId: string, date: string): ChampionshipDate => ({
  dateId: `${championshipId}-${date}`,
  championshipId,
  date,
  startTime: '18:00',
  endTime: '21:00',
  locationId: 'bertran',
  circuit: 'A',
})

describe('selectHomeChampionship', () => {
  it('returns null when there are no championships', () => {
    expect(selectHomeChampionship([], [], '2027-01-01')).toBeNull()
  })

  it('ignores championships that are not published', () => {
    const all = ['draft', 'in_progress', 'closed'].map((s) =>
      championship(`c-${s}`, s as Championship['status']),
    )
    const dates = all.map((c) => dateOf(c.championshipId, '2027-02-01'))
    expect(selectHomeChampionship(all, dates, '2027-01-01')).toBeNull()
  })

  it('picks the published championship with the nearest upcoming date', () => {
    const all = [championship('far'), championship('near')]
    const dates = [dateOf('far', '2027-05-01'), dateOf('near', '2027-02-01')]
    expect(selectHomeChampionship(all, dates, '2027-01-01')?.championshipId).toBe('near')
  })

  it('counts today as upcoming', () => {
    const dates = [dateOf('a', '2027-01-01')]
    expect(selectHomeChampionship([championship('a')], dates, '2027-01-01')?.championshipId).toBe('a')
  })

  it('ignores past dates and excludes championships with only past dates', () => {
    const all = [championship('past'), championship('mixed')]
    const dates = [
      dateOf('past', '2026-12-01'),
      dateOf('mixed', '2026-12-01'),
      dateOf('mixed', '2027-03-01'),
    ]
    expect(selectHomeChampionship(all, dates, '2027-01-01')?.championshipId).toBe('mixed')
  })

  it('breaks ties by championship id and does not mutate inputs', () => {
    const all = [championship('b'), championship('a')]
    const dates = [dateOf('b', '2027-02-01'), dateOf('a', '2027-02-01')]
    const frozen = Object.freeze([...all])
    expect(selectHomeChampionship(frozen, dates, '2027-01-01')?.championshipId).toBe('a')
  })
})
