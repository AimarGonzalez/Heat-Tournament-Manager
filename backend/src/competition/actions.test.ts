import { describe, expect, it } from 'vitest'
import type { GetHomeResponse } from '@shared/api/contract'
import {
  BERTRAN,
  buildDeps,
  championship,
  championshipDate,
  dataOf,
  defaultWorld,
  get,
  handlerFor,
  player,
  registration,
} from '../testing/fixtures'
import { registrationsTable } from '../registration/tables'

describe('getHome', () => {
  it('returns null championship and no players when nothing is published', () => {
    const deps = buildDeps({ ...defaultWorld, championships: [championship('c', { status: 'draft' })] })
    expect(dataOf<GetHomeResponse>(get(handlerFor(deps), 'getHome'))).toEqual({
      championship: null,
      registeredPlayers: [],
      lastFinished: null,
      live: null,
    })
  })

  it('returns the nearest published championship with dates, location and registered players', () => {
    const home = dataOf<GetHomeResponse>(get(handlerFor(buildDeps()), 'getHome'))
    expect(home.championship).toMatchObject({
      championshipId: '2027-01',
      status: 'published',
      dates: [
        { date: '2027-02-01', startTime: '18:00', location: BERTRAN },
        { date: '2027-02-08' },
      ],
    })
    expect(home.registeredPlayers.map((p) => [p.playerId, p.displayName])).toEqual([
      ['P0001', 'Player 1'],
      ['P0002', 'Speedy'],
    ])
  })

  it('chooses the published championship with the nearest future date and uses the clock', () => {
    const world = {
      ...defaultWorld,
      championships: [championship('late'), championship('soon')],
      dates: [championshipDate('late', '2027-06-01'), championshipDate('soon', '2027-03-01')],
      registrations: [],
    }
    const handle = handlerFor(buildDeps(world))
    expect(dataOf<GetHomeResponse>(get(handle, 'getHome')).championship?.championshipId).toBe('soon')
    const later = handlerFor(buildDeps(world, { now: new Date('2027-04-01T00:00:00Z') }))
    expect(dataOf<GetHomeResponse>(get(later, 'getHome')).championship?.championshipId).toBe('late')
  })

  it('keeps a date upcoming until midnight in Madrid, not in UTC', () => {
    const world = {
      ...defaultWorld,
      championships: [championship('c')],
      dates: [championshipDate('c', '2027-02-01')],
      registrations: [],
    }
    const lateMadridEvening = new Date('2027-01-31T23:30:00Z')
    const afterMadridMidnight = new Date('2027-02-01T23:30:00Z')
    const at = (now: Date) =>
      dataOf<GetHomeResponse>(get(handlerFor(buildDeps(world, { now })), 'getHome')).championship
    expect(at(lateMadridEvening)?.championshipId).toBe('c')
    expect(at(new Date('2027-02-01T10:00:00Z'))?.championshipId).toBe('c')
    expect(at(afterMadridMidnight)).toBeNull()
  })

  it('skips registrations whose player no longer exists', () => {
    const deps = buildDeps({
      ...defaultWorld,
      players: [player(1)],
    })
    expect(dataOf<GetHomeResponse>(get(handlerFor(deps), 'getHome')).registeredPlayers).toHaveLength(1)
  })

  it('serves the cached copy for 60 seconds and ignores manual edits meanwhile', () => {
    const deps = buildDeps()
    const handle = handlerFor(deps)
    get(handle, 'getHome')
    deps.store.append(registrationsTable, registration('2027-01', 'P0001'))
    deps.store.update(registrationsTable, () => true, { playerId: 'P0002' })
    const cachedHome = dataOf<GetHomeResponse>(get(handle, 'getHome'))
    expect(cachedHome.registeredPlayers.map((p) => p.playerId)).toEqual(['P0001', 'P0002'])
  })
})
