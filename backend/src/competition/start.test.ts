import { describe, expect, it } from 'vitest'
import type { GetHomeResponse, LiveResponse } from '@shared/api/contract'
import {
  buildDeps,
  championship,
  championshipDate,
  dataOf,
  defaultWorld,
  errorCodeOf,
  handlerFor,
  liveWorld,
  LIVE_ID,
  NOW,
  post,
} from '../testing/fixtures'
import { changeLogTable } from '../audit/tables'
import { tableAssignmentsTable } from '../seating/tables'
import { championshipsTable } from './tables'

const start = (deps = buildDeps(), payload: unknown = { championshipId: '2027-01', raceCount: 4 }) =>
  post(handlerFor(deps), 'startChampionship', 'token-boss', payload)

describe('startChampionship', () => {
  it('starts a published championship with every registered player on the bench', () => {
    const deps = buildDeps()
    const { live } = dataOf<LiveResponse>(start(deps))
    expect(live).toMatchObject({ status: 'in_progress', raceCount: 4 })
    expect(live.bench.map((p) => p.playerId)).toEqual(['P0001', 'P0002'])
    expect(live.tables.flatMap((t) => t.players)).toEqual([])
    expect(deps.store.readAll(championshipsTable)[0]).toMatchObject({
      status: 'in_progress',
      raceCount: 4,
      startedAt: NOW.toISOString(),
    })
    expect(deps.store.readAll(tableAssignmentsTable).map((r) => r.tableNumber)).toEqual([null, null])
  })

  it('accepts the limits of 1 and 20 races', () => {
    expect(errorCodeOf(start(buildDeps(), { championshipId: '2027-01', raceCount: 21 }))).toBe('INVALID_INPUT')
    expect(dataOf<LiveResponse>(start(buildDeps(), { championshipId: '2027-01', raceCount: 20 })).live.raceCount).toBe(20)
    expect(dataOf<LiveResponse>(start(buildDeps(), { championshipId: '2027-01', raceCount: 1 })).live.raceCount).toBe(1)
  })

  it('refuses a championship that is not published', () => {
    ;(['draft', 'in_progress', 'closed'] as const).forEach((status) => {
      const deps = buildDeps({ ...defaultWorld, championships: [championship('2027-01', { status })] })
      expect(errorCodeOf(start(deps))).toBe('CONFLICT')
    })
  })

  it('refuses to start while another championship is in progress', () => {
    const deps = buildDeps({
      ...defaultWorld,
      championships: [championship('2027-01'), championship('2027-00', { status: 'in_progress' })],
    })
    expect(errorCodeOf(start(deps))).toBe('CONFLICT')
    expect(deps.store.readAll(championshipsTable)[0]!.status).toBe('published')
  })

  it('validates the input and the existence of the championship', () => {
    const deps = buildDeps()
    expect(errorCodeOf(start(deps, {}))).toBe('INVALID_INPUT')
    expect(errorCodeOf(start(deps, { championshipId: '2027-01', raceCount: 0 }))).toBe('INVALID_INPUT')
    expect(errorCodeOf(start(deps, { championshipId: '2027-01', raceCount: 1.5 }))).toBe('INVALID_INPUT')
    expect(errorCodeOf(start(deps, { championshipId: '2027-01', raceCount: 21 }))).toBe('INVALID_INPUT')
    expect(errorCodeOf(start(deps, { championshipId: '2027-01', raceCount: 1e9 }))).toBe('INVALID_INPUT')
    expect(errorCodeOf(start(deps, { championshipId: '2027-01', raceCount: '3' }))).toBe('INVALID_INPUT')
    expect(errorCodeOf(start(deps, { championshipId: 'zz', raceCount: 3 }))).toBe('NOT_FOUND')
  })

  it('logs the start in the ChangeLog', () => {
    const deps = buildDeps()
    start(deps)
    expect(deps.store.readAll(changeLogTable)).toEqual([
      expect.objectContaining({
        entity: 'Championship',
        entityKey: '2027-01',
        oldValue: 'published',
        newValue: JSON.stringify({ status: 'in_progress', raceCount: 4 }),
        timestamp: NOW.toISOString(),
      }),
    ])
  })

  it('moves the championship from the upcoming slot to live in getHome right away', () => {
    const deps = buildDeps()
    const handle = handlerFor(deps)
    expect(dataOf<GetHomeResponse>(post(handle, 'getHome')).live).toBeNull()
    start(deps)
    const home = dataOf<GetHomeResponse>(post(handle, 'getHome'))
    expect(home.live?.championshipId).toBe('2027-01')
    expect(home.championship).toBeNull()
  })
})

describe('getHome live', () => {
  it('returns the in progress championship next to the upcoming one', () => {
    const deps = buildDeps({
      ...liveWorld,
      championships: [...liveWorld.championships!, championship('2027-02')],
      dates: [...liveWorld.dates!, championshipDate('2027-02', '2027-03-01')],
    })
    const home = dataOf<GetHomeResponse>(post(handlerFor(deps), 'getHome'))
    expect(home.live?.championshipId).toBe(LIVE_ID)
    expect(home.championship?.championshipId).toBe('2027-02')
  })

  it('does not expose emails, payment or other private data', () => {
    const json = JSON.stringify(post(handlerFor(buildDeps(liveWorld)), 'getHome'))
    expect(json).not.toMatch(/@example\.com|email|paid|createdAt|registeredAt|"source"/)
  })
})
