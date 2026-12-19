import { describe, expect, it } from 'vitest'
import type { PlayerStanding } from './standings'
import { championshipTrophies, trophyRoom } from './trophies'

const standing = (playerId: string, rank: number, totalPoints = 0): PlayerStanding => ({
  playerId,
  rank,
  totalPoints,
  racePoints: [],
})

describe('championshipTrophies', () => {
  it('gives gold, silver and bronze to ranks 1, 2 and 3', () => {
    const standings = [standing('A', 1), standing('B', 2), standing('C', 3), standing('D', 4)]
    expect(championshipTrophies(standings)).toEqual({ gold: ['A'], silver: ['B'], bronze: ['C'] })
  })

  it('gives the same medal to players sharing a rank', () => {
    const standings = [standing('A', 1), standing('B', 1), standing('C', 3), standing('D', 3)]
    expect(championshipTrophies(standings)).toEqual({ gold: ['A', 'B'], silver: [], bronze: ['C', 'D'] })
  })

  it('returns empty podiums without standings', () => {
    expect(championshipTrophies([])).toEqual({ gold: [], silver: [], bronze: [] })
  })

  it('returns only the medals that exist with fewer than 3 players', () => {
    expect(championshipTrophies([standing('A', 1)])).toEqual({ gold: ['A'], silver: [], bronze: [] })
  })
})

describe('trophyRoom', () => {
  it('returns no entries without closed championships', () => {
    expect(trophyRoom([])).toEqual([])
  })

  it('counts medals and sums season points across championships', () => {
    const closed = [
      { standings: [standing('A', 1, 20), standing('B', 2, 15), standing('C', 3, 10)] },
      { standings: [standing('B', 1, 25), standing('A', 2, 18), standing('C', 4, 5)] },
    ]
    expect(trophyRoom(closed)).toEqual([
      { playerId: 'B', gold: 1, silver: 1, bronze: 0, seasonPoints: 40 },
      { playerId: 'A', gold: 1, silver: 1, bronze: 0, seasonPoints: 38 },
      { playerId: 'C', gold: 0, silver: 0, bronze: 1, seasonPoints: 15 },
    ])
  })

  it('orders by gold, then silver, then bronze', () => {
    const closed = [
      { standings: [standing('A', 1), standing('B', 2), standing('C', 3), standing('D', 4)] },
      { standings: [standing('D', 1), standing('B', 2), standing('C', 3), standing('A', 4)] },
      { standings: [standing('B', 1), standing('C', 2), standing('D', 3), standing('A', 4)] },
    ]
    expect(trophyRoom(closed).map((e) => e.playerId)).toEqual(['B', 'D', 'A', 'C'])
  })

  it('breaks ties on medals with season points', () => {
    const closed = [
      { standings: [standing('A', 1, 10), standing('B', 1, 30)] },
    ]
    expect(trophyRoom(closed).map((e) => e.playerId)).toEqual(['B', 'A'])
  })

  it('lists players without medals after medalists', () => {
    const closed = [{ standings: [standing('A', 1, 1), standing('B', 2, 1), standing('C', 3, 1), standing('D', 4, 99)] }]
    expect(trophyRoom(closed).map((e) => e.playerId)).toEqual(['A', 'B', 'C', 'D'])
  })

  it('is deterministic for fully tied players by player id', () => {
    const closed = [{ standings: [standing('B', 4, 5), standing('A', 4, 5)] }]
    expect(trophyRoom(closed).map((e) => e.playerId)).toEqual(['A', 'B'])
  })
})
