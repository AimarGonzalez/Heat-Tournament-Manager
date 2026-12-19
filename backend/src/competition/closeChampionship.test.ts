import { describe, expect, it } from 'vitest'
import type { CloseChampionshipResponse, GetHomeResponse } from '@shared/api/contract'
import { changeLogTable } from '../audit/tables'
import {
  buildDeps,
  dataOf,
  errorCodeOf,
  get,
  handlerFor,
  LIVE_ID,
  NOW,
  post,
  racingWorld,
  raceResult,
  seat,
  validationRow,
  type World,
} from '../testing/fixtures'
import { championshipsTable } from './tables'

const TABLE_ONE = ['P0001', 'P0002', 'P0003']

// Races 1 and 2 are complete for table 1 and every position has 2 validations; P0004 is on the bench.
const completeWorld: World = {
  ...racingWorld,
  championships: racingWorld.championships!.map((c) => ({ ...c, raceCount: 2 })),
  assignments: [...TABLE_ONE.map((id) => seat(LIVE_ID, id, 1)), seat(LIVE_ID, 'P0004', null)],
  results: [1, 2].flatMap((race) =>
    TABLE_ONE.map((id, i) => raceResult(LIVE_ID, race, id, 1, i + 1, { updatedBy: 'P0005' })),
  ),
  validations: [1, 2].flatMap((race) =>
    TABLE_ONE.flatMap((id) =>
      TABLE_ONE.filter((other) => other !== id).map((other) => validationRow(race, id, 'position', other)),
    ),
  ),
}

const close = (token: string | undefined, force: boolean, world: World = completeWorld, environment?: 'test') => {
  const deps = buildDeps(world, { environment })
  const response = post(handlerFor(deps), 'closeChampionship', token, { championshipId: LIVE_ID, force })
  return { deps, response }
}

const incomplete: World = { ...completeWorld, validations: completeWorld.validations!.slice(1) }
const missingResult: World = { ...completeWorld, results: completeWorld.results!.slice(1) }
const nobody: World = { ...completeWorld, assignments: [], results: [], validations: [] }

describe('closeChampionship permissions', () => {
  it('requires login', () => {
    expect(errorCodeOf(close(undefined, false).response)).toBe('UNAUTHENTICATED')
  })

  it('lets a participant close a complete, validated championship', () => {
    const { deps, response } = close('token-p1', false)
    expect(response.ok).toBe(true)
    const row = deps.store.readAll(championshipsTable)[0]!
    expect(row).toMatchObject({ status: 'closed', closedAt: NOW.toISOString(), closedBy: 'P0001', forcedClose: false })
  })

  it('lets a player on the bench close it too (any participant)', () => {
    expect(close('token-p3', false).response.ok).toBe(true)
  })

  it('forbids a participant when positions lack validations, even with force', () => {
    const { deps, response } = close('token-p1', true, incomplete)
    expect(errorCodeOf(response)).toBe('FORBIDDEN')
    expect(!response.ok && response.error.message).toContain('validaciones')
    expect(deps.store.readAll(championshipsTable)[0]!.status).toBe('in_progress')
  })

  it('forbids a participant when a result is missing', () => {
    const { response } = close('token-p1', false, missingResult)
    expect(errorCodeOf(response)).toBe('FORBIDDEN')
    expect(!response.ok && response.error.message).toContain('pendientes')
  })

  it('forbids a participant when nobody is seated or no race was played', () => {
    expect(errorCodeOf(close('token-p1', false, nobody).response)).toBe('FORBIDDEN')
  })

  it('answers CONFLICT to an admin without force and keeps the championship open', () => {
    const { deps, response } = close('token-boss', false, incomplete)
    expect(errorCodeOf(response)).toBe('CONFLICT')
    expect(deps.store.readAll(championshipsTable)[0]!.status).toBe('in_progress')
  })

  it('lets an admin force the close and records it', () => {
    const { deps, response } = close('token-boss', true, incomplete)
    expect(response.ok).toBe(true)
    expect(deps.store.readAll(championshipsTable)[0]).toMatchObject({ status: 'closed', forcedClose: true, closedBy: 'P0005' })
  })

  it('lets an admin force-close even with no data at all', () => {
    expect(close('token-boss', true, nobody).response.ok).toBe(true)
  })

  it('lets an admin close a complete championship without force, not marked as forced', () => {
    const { deps, response } = close('token-boss', false)
    expect(response.ok).toBe(true)
    expect(deps.store.readAll(championshipsTable)[0]!.forcedClose).toBe(false)
  })

  it('blocks participants in the test environment and lets admins in', () => {
    expect(errorCodeOf(close('token-p1', false, completeWorld, 'test').response)).toBe('FORBIDDEN')
    expect(close('token-boss', false, completeWorld, 'test').response.ok).toBe(true)
  })
})

describe('closeChampionship input and state', () => {
  const run = (payload: object, world: World = completeWorld) =>
    post(handlerFor(buildDeps(world)), 'closeChampionship', 'token-boss', payload)

  it('requires a boolean force and a championshipId', () => {
    expect(errorCodeOf(run({ championshipId: LIVE_ID }))).toBe('INVALID_INPUT')
    expect(errorCodeOf(run({ championshipId: LIVE_ID, force: 'yes' }))).toBe('INVALID_INPUT')
    expect(errorCodeOf(run({ force: true }))).toBe('INVALID_INPUT')
  })

  it('answers NOT_FOUND for an unknown championship', () => {
    expect(errorCodeOf(run({ championshipId: 'nope', force: true }))).toBe('NOT_FOUND')
  })

  it('answers CONFLICT when it is already closed', () => {
    const closed = { ...completeWorld, championships: completeWorld.championships!.map((c) => ({ ...c, status: 'closed' as const })) }
    expect(errorCodeOf(run({ championshipId: LIVE_ID, force: true }, closed))).toBe('CONFLICT')
  })
})

describe('closeChampionship result', () => {
  it('returns the final standings and podium with public data only', () => {
    const { finished } = dataOf<CloseChampionshipResponse>(close('token-p1', false).response)
    expect(finished.status).toBe('closed')
    expect(finished.closedAt).toBe(NOW.toISOString())
    expect(finished.forcedClose).toBe(false)
    expect(finished.standings.slice(0, 3).map((s) => [s.player.playerId, s.totalPoints, s.rank])).toEqual([
      ['P0001', 18, 1],
      ['P0002', 12, 2],
      ['P0003', 8, 3],
    ])
    expect(finished.podium.gold.map((p) => p.playerId)).toEqual(['P0001'])
    expect(finished.podium.silver.map((p) => p.playerId)).toEqual(['P0002'])
    expect(finished.podium.bronze.map((p) => p.playerId)).toEqual(['P0003'])
    expect(JSON.stringify(finished)).not.toContain('@example.com')
  })

  it('leaves players without results off the podium after a forced close', () => {
    const { finished } = dataOf<CloseChampionshipResponse>(close('token-boss', true, nobody).response)
    expect(finished.podium).toEqual({ gold: [], silver: [], bronze: [] })
    expect(finished.forcedClose).toBe(true)
  })

  it('writes the close to the ChangeLog', () => {
    const { deps } = close('token-boss', true, incomplete)
    expect(deps.store.readAll(changeLogTable)).toEqual([
      {
        timestamp: NOW.toISOString(),
        actorId: 'P0005',
        entity: 'Championship',
        entityKey: LIVE_ID,
        oldValue: 'in_progress',
        newValue: JSON.stringify({ status: 'closed', forcedClose: true }),
      },
    ])
  })

  it('moves the championship from live to lastFinished on the home', () => {
    const deps = buildDeps(completeWorld)
    const handle = handlerFor(deps)
    expect(dataOf<GetHomeResponse>(get(handle, 'getHome')).live).not.toBeNull()
    post(handle, 'closeChampionship', 'token-p1', { championshipId: LIVE_ID, force: false })
    const home = dataOf<GetHomeResponse>(get(handle, 'getHome'))
    expect(home.live).toBeNull()
    expect(home.lastFinished?.championshipId).toBe(LIVE_ID)
    expect(home.lastFinished?.podium.gold.map((p) => p.playerId)).toEqual(['P0001'])
  })
})

describe('closeChampionship concurrency', () => {
  it('does not close twice when another request closed it before the lock was taken', () => {
    const deps = buildDeps(completeWorld)
    const store = deps.store
    const racing = {
      ...deps,
      store: {
        ...store,
        withLock: <R>(action: () => R): R =>
          store.withLock(() => {
            store.update(championshipsTable, () => true, { status: 'closed', closedAt: '2027-01-01T00:00:00.000Z' })
            return action()
          }),
      },
    }
    const response = post(handlerFor(racing), 'closeChampionship', 'token-p1', { championshipId: LIVE_ID, force: false })
    expect(errorCodeOf(response)).toBe('CONFLICT')
    expect(store.readAll(championshipsTable)[0]!.closedAt).toBe('2027-01-01T00:00:00.000Z')
  })
})
