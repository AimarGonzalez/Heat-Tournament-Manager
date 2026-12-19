import { describe, expect, it } from 'vitest'
import { seat, seededRandom } from '../testing/fixtures'
import {
  buildDebugPlayers,
  buildDebugRegistrations,
  nextChampionshipId,
  nextSeasonId,
  randomRaceResults,
} from './rules'

describe('buildDebugPlayers', () => {
  it('continues the P#### sequence and builds invalid-domain emails', () => {
    const players = buildDebugPlayers(2, ['P0001', 'P0007'], 't')
    expect(players.map((p) => [p.playerId, p.email])).toEqual([
      ['P0008', 'debug+8@example.invalid'],
      ['P0009', 'debug+9@example.invalid'],
    ])
    expect(players.every((p) => p.alias === '' && p.category === null && p.createdAt === 't')).toBe(true)
  })

  it('starts at P0001 on an empty list', () => {
    expect(buildDebugPlayers(1, [], 't')[0]!.playerId).toBe('P0001')
  })
})

describe('buildDebugRegistrations', () => {
  it('registers every player as paid and manual', () => {
    const players = buildDebugPlayers(2, [], 't')
    expect(buildDebugRegistrations('c', players, 'now')).toEqual([
      { championshipId: 'c', playerId: 'P0001', registeredAt: 'now', source: 'manual', paid: true, paidAt: 'now' },
      { championshipId: 'c', playerId: 'P0002', registeredAt: 'now', source: 'manual', paid: true, paidAt: 'now' },
    ])
  })
})

describe('ids', () => {
  it('numbers championships after the highest of the season', () => {
    expect(nextChampionshipId('2027', [])).toBe('2027-01')
    expect(nextChampionshipId('2027', ['2027-01', '2027-03', '2026-09', 'x'])).toBe('2027-04')
  })

  it('finds a free season id', () => {
    expect(nextSeasonId('2027', [])).toBe('2027')
    expect(nextSeasonId('2027', ['2027', '2027-2'])).toBe('2027-3')
  })
})

describe('randomRaceResults', () => {
  const seats = [seat('c', 'P2', 1), seat('c', 'P1', 1), seat('c', 'P3', 2), seat('c', 'P4', null)]

  it('gives each seated player a unique position within the table size, none to the bench', () => {
    const results = randomRaceResults('c', 2, seats, seededRandom(3), 'now')
    expect(results.map((r) => r.playerId).sort()).toEqual(['P1', 'P2', 'P3'])
    expect(results.filter((r) => r.tableNumber === 1).map((r) => r.position).sort()).toEqual([1, 2])
    expect(results.find((r) => r.playerId === 'P3')!.position).toBe(1)
    expect(results.every((r) => r.raceNumber === 2 && r.updatedAt === 'now')).toBe(true)
  })

  it('is deterministic for the same generator', () => {
    expect(randomRaceResults('c', 1, seats, seededRandom(9), 'n')).toEqual(
      randomRaceResults('c', 1, seats, seededRandom(9), 'n'),
    )
  })
})
