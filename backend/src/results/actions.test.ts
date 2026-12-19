import { describe, expect, it } from 'vitest'
import type { GetHomeResponse, LiveResponse } from '@shared/api/contract'
import { changeLogTable } from '../audit/tables'
import {
  buildDeps,
  dataOf,
  errorCodeOf,
  handlerFor,
  liveWorld,
  LIVE_ID,
  NOW,
  post,
  raceResult,
  type World,
} from '../testing/fixtures'
import { validationsTable } from '../validation/tables'
import { resultsTable } from './tables'

const base = { championshipId: LIVE_ID, raceNumber: 1, tableNumber: 1 }
const positions = (...pairs: [string, number][]) => pairs.map(([playerId, position]) => ({ playerId, position }))

const save = (token: string, payload: object, world: World = liveWorld) => {
  const deps = buildDeps(world)
  return { deps, response: post(handlerFor(deps), 'saveRaceResults', token, payload) }
}

describe('saveRaceResults authorization', () => {
  const payload = { ...base, positions: positions(['P0001', 1], ['P0002', 2]) }

  it('lets a player seated at that table save its results', () => {
    expect(save('token-p1', payload).response.ok).toBe(true)
  })

  it('lets an admin save any table', () => {
    expect(save('token-boss', payload).response.ok).toBe(true)
    const other = { ...base, tableNumber: 2, positions: positions(['P0003', 1]) }
    expect(save('token-boss', other).response.ok).toBe(true)
  })

  it('forbids a player seated at another table', () => {
    const { deps, response } = save('token-p3', payload)
    expect(errorCodeOf(response)).toBe('FORBIDDEN')
    expect(deps.store.readAll(resultsTable)).toEqual([])
  })

  it('forbids a player on the bench', () => {
    const world = { ...liveWorld, assignments: [] }
    expect(errorCodeOf(save('token-p1', payload, world).response)).toBe('FORBIDDEN')
  })

  it('requires login', () => {
    const deps = buildDeps(liveWorld)
    expect(errorCodeOf(post(handlerFor(deps), 'saveRaceResults', undefined, payload))).toBe('UNAUTHENTICATED')
  })
})

describe('saveRaceResults', () => {
  it('stores positions with table, author and time, and returns the live championship', () => {
    const { deps, response } = save('token-p1', { ...base, positions: positions(['P0001', 2], ['P0002', 1]) })
    expect(deps.store.readAll(resultsTable)).toEqual([
      { ...raceResult(LIVE_ID, 1, 'P0001', 1, 2), updatedBy: 'P0001', updatedAt: NOW.toISOString() },
      { ...raceResult(LIVE_ID, 1, 'P0002', 1, 1), updatedBy: 'P0001', updatedAt: NOW.toISOString() },
    ])
    const { live } = dataOf<LiveResponse>(response)
    expect(live.results.map((r) => [r.playerId, r.points, r.updatedBy])).toEqual([
      ['P0002', 9, 'Player 1'],
      ['P0001', 6, 'Player 1'],
    ])
    expect(live.races[0]!.finished).toBe(false)
    expect(live.standings[0]!.player.playerId).toBe('P0002')
  })

  it('finishes the race once everyone seated has a position', () => {
    const deps = buildDeps(liveWorld)
    const handle = handlerFor(deps)
    post(handle, 'saveRaceResults', 'token-p1', { ...base, positions: positions(['P0001', 1], ['P0002', 2]) })
    const { live } = dataOf<LiveResponse>(
      post(handle, 'saveRaceResults', 'token-p3', { ...base, tableNumber: 2, positions: positions(['P0003', 1]) }),
    )
    expect(live.races[0]).toEqual({ raceNumber: 1, finished: true })
    expect(live.nextRace?.raceNumber).toBe(2)
  })

  it('allows a partial save and completing it later', () => {
    const deps = buildDeps(liveWorld)
    const handle = handlerFor(deps)
    post(handle, 'saveRaceResults', 'token-p1', { ...base, positions: positions(['P0001', 1]) })
    expect(deps.store.readAll(resultsTable)).toHaveLength(1)
    post(handle, 'saveRaceResults', 'token-p1', { ...base, positions: positions(['P0002', 2]) })
    expect(deps.store.readAll(resultsTable)).toHaveLength(2)
  })

  it('overwrites a result, updates author and time, and logs the change in ChangeLog', () => {
    const world = { ...liveWorld, results: [raceResult(LIVE_ID, 1, 'P0001', 1, 1, { updatedBy: 'P0002' })] }
    const { deps } = save('token-p1', { ...base, positions: positions(['P0001', 2]) }, world)
    expect(deps.store.readAll(resultsTable)).toEqual([
      { ...raceResult(LIVE_ID, 1, 'P0001', 1, 2), updatedBy: 'P0001', updatedAt: NOW.toISOString() },
    ])
    expect(deps.store.readAll(changeLogTable)).toEqual([
      {
        timestamp: NOW.toISOString(),
        actorId: 'P0001',
        entity: 'Result',
        entityKey: `${LIVE_ID}/1/P0001`,
        oldValue: '1',
        newValue: '2',
      },
    ])
  })

  it('logs new results with an empty old value and nothing for unchanged ones', () => {
    const world = { ...liveWorld, results: [raceResult(LIVE_ID, 1, 'P0001', 1, 1)] }
    const { deps } = save('token-p1', { ...base, positions: positions(['P0001', 1], ['P0002', 2]) }, world)
    expect(deps.store.readAll(changeLogTable).map((e) => [e.entityKey, e.oldValue, e.newValue])).toEqual([
      [`${LIVE_ID}/1/P0002`, '', '2'],
    ])
    expect(deps.store.readAll(resultsTable)[0]!.updatedBy).toBe('P0001')
  })

  it('records the admin as author when an admin saves', () => {
    const { deps } = save('token-boss', { ...base, positions: positions(['P0001', 1]) })
    expect(deps.store.readAll(resultsTable)[0]!.updatedBy).toBe('P0005')
  })
})

describe('saveRaceResults validations (VAL-04)', () => {
  const validation = (playerId: string, kind: 'position' | 'cards', raceNumber = 1) => ({
    championshipId: LIVE_ID,
    raceNumber,
    playerId,
    kind,
    validatorId: 'P0002',
    validatedAt: '2027-01-09T00:00:00.000Z',
  })
  const world: World = {
    ...liveWorld,
    results: [raceResult(LIVE_ID, 1, 'P0001', 1, 1), raceResult(LIVE_ID, 1, 'P0002', 1, 2)],
    validations: [
      validation('P0001', 'position'),
      validation('P0001', 'cards'),
      validation('P0002', 'position'),
      validation('P0001', 'position', 2),
    ],
  }

  it('deletes the position validations of every position that changed (a swap)', () => {
    const { deps } = save('token-p1', { ...base, positions: positions(['P0001', 2], ['P0002', 1]) }, world)
    expect(deps.store.readAll(validationsTable).map((v) => [v.playerId, v.kind, v.raceNumber])).toEqual([
      ['P0001', 'cards', 1],
      ['P0001', 'position', 2],
    ])
  })

  it('keeps validations when a position is saved unchanged', () => {
    const { deps } = save('token-p1', { ...base, positions: positions(['P0001', 1]) }, world)
    expect(deps.store.readAll(validationsTable)).toHaveLength(4)
  })

  it('clears position validations of the edited player in that race only', () => {
    const { deps } = save('token-p1', { ...base, positions: positions(['P0001', 2]) }, world)
    expect(deps.store.readAll(validationsTable).map((v) => [v.playerId, v.kind, v.raceNumber])).toEqual([
      ['P0001', 'cards', 1],
      ['P0002', 'position', 1],
      ['P0001', 'position', 2],
    ])
  })
})

describe('saveRaceResults input validation', () => {
  const cases: [string, object][] = [
    ['missing positions', base],
    ['empty positions', { ...base, positions: [] }],
    ['malformed positions', { ...base, positions: [{ playerId: 'P0001' }] }],
    ['player of another table', { ...base, positions: positions(['P0003', 1]) }],
    ['position 0', { ...base, positions: positions(['P0001', 0]) }],
    ['position above the table size', { ...base, positions: positions(['P0001', 3]) }],
    ['repeated positions', { ...base, positions: positions(['P0001', 1], ['P0002', 1]) }],
    ['repeated player', { ...base, positions: positions(['P0001', 1], ['P0001', 2]) }],
    ['fractional position', { ...base, positions: positions(['P0001', 1.5]) }],
    ['race 0', { ...base, raceNumber: 0, positions: positions(['P0001', 1]) }],
    ['race above raceCount', { ...base, raceNumber: 4, positions: positions(['P0001', 1]) }],
    ['table 0', { ...base, tableNumber: 0, positions: positions(['P0001', 1]) }],
    ['table above tableCount', { ...base, tableNumber: 3, positions: positions(['P0001', 1]) }],
    ['missing championshipId', { raceNumber: 1, tableNumber: 1, positions: positions(['P0001', 1]) }],
  ]

  it.each(cases)('rejects %s and writes nothing', (_name, payload) => {
    const { deps, response } = save('token-boss', payload)
    expect(errorCodeOf(response)).toBe('INVALID_INPUT')
    expect(deps.store.readAll(resultsTable)).toEqual([])
    expect(deps.store.readAll(changeLogTable)).toEqual([])
  })

  it('answers NOT_FOUND for an unknown championship and CONFLICT when it is not in progress', () => {
    const payload = { ...base, positions: positions(['P0001', 1]) }
    expect(errorCodeOf(save('token-boss', { ...payload, championshipId: 'zz' }).response)).toBe('NOT_FOUND')
    const published = { ...liveWorld, championships: [{ ...liveWorld.championships![0]!, status: 'published' as const }] }
    expect(errorCodeOf(save('token-boss', payload, published).response)).toBe('CONFLICT')
  })

  it('answers NOT_FOUND when the caller has no player row', () => {
    const world = { ...liveWorld, players: liveWorld.players!.slice(0, 4) }
    const payload = { ...base, positions: positions(['P0001', 1]) }
    expect(errorCodeOf(save('token-boss', payload, world).response)).toBe('NOT_FOUND')
  })
})

describe('saveRaceResults and the public home', () => {
  it('shows saved results in getHome right away (cache invalidated)', () => {
    const deps = buildDeps(liveWorld)
    const handle = handlerFor(deps)
    expect(dataOf<GetHomeResponse>(post(handle, 'getHome')).live?.results).toEqual([])
    post(handle, 'saveRaceResults', 'token-p1', { ...base, positions: positions(['P0001', 1]) })
    expect(dataOf<GetHomeResponse>(post(handle, 'getHome')).live?.results).toHaveLength(1)
  })
})
