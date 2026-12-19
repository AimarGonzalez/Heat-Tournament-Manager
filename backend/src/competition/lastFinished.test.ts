import { describe, expect, it } from 'vitest'
import type { GetHomeResponse } from '@shared/api/contract'
import {
  buildDeps,
  championship,
  dataOf,
  defaultWorld,
  get,
  handlerFor,
  liveWorld,
  player,
  raceResult,
  registration,
  type World,
} from '../testing/fixtures'

const closed = (id: string, closedAt: string | null) =>
  championship(id, { status: 'closed', closedAt, raceCount: 1 })

const base: World = {
  ...defaultWorld,
  players: [player(1, { email: 'secret@example.com' }), player(2), player(3)],
  championships: [closed('2027-01', '2027-02-01T10:00:00.000Z'), closed('2027-02', '2027-03-01T10:00:00.000Z')],
  dates: [],
  registrations: ['P0001', 'P0002', 'P0003'].flatMap((id) => [registration('2027-01', id), registration('2027-02', id)]),
  results: [
    raceResult('2027-01', 1, 'P0001', 1, 1),
    raceResult('2027-01', 1, 'P0002', 1, 2),
    raceResult('2027-02', 1, 'P0003', 1, 1),
    raceResult('2027-02', 1, 'P0002', 1, 2),
  ],
}

const home = (world: World) => dataOf<GetHomeResponse>(get(handlerFor(buildDeps(world)), 'getHome'))

describe('getHome.lastFinished', () => {
  it('is the championship closed most recently', () => {
    const { lastFinished } = home(base)
    expect(lastFinished?.championshipId).toBe('2027-02')
    expect(lastFinished?.podium.gold.map((p) => p.playerId)).toEqual(['P0003'])
    expect(lastFinished?.podium.silver.map((p) => p.playerId)).toEqual(['P0002'])
  })

  it('is null while a championship is in progress', () => {
    const world = { ...base, championships: [...base.championships!, ...liveWorld.championships!] }
    expect(home(world).lastFinished).toBeNull()
    expect(home(world).live).not.toBeNull()
  })

  it('is null when nothing was closed', () => {
    expect(home(defaultWorld).lastFinished).toBeNull()
  })

  it('treats a missing closedAt as the oldest', () => {
    const world = { ...base, championships: [closed('2027-01', null), closed('2027-02', '2027-03-01T10:00:00.000Z')] }
    expect(home(world).lastFinished?.championshipId).toBe('2027-02')
  })

  it('does not expose private data', () => {
    const text = JSON.stringify(home(base))
    expect(text).not.toContain('secret@example.com')
    expect(text).not.toContain('"email"')
    expect(text).not.toContain('"paid"')
  })
})
