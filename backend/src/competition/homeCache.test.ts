import { describe, expect, it } from 'vitest'
import type { Cache } from '../cache/cache'
import { buildDeps, dataOf, get, handlerFor, liveWorld, LIVE_ID, post, raceResult } from '../testing/fixtures'
import { championshipCacheKey, forcePublish, HOME_CACHE_KEY, TROPHY_ROOM_CACHE_KEY } from './homeCache'
import { updateChampionship } from './service'

const writes: readonly [string, string, unknown][] = [
  ['setTableCount', 'token-boss', { championshipId: LIVE_ID, tableCount: 3 }],
  ['assignTables', 'token-boss', { championshipId: LIVE_ID, mode: 'random' }],
  ['emptyTables', 'token-boss', { championshipId: LIVE_ID }],
  ['movePlayer', 'token-boss', { championshipId: LIVE_ID, playerId: 'P0001', tableNumber: null }],
  ['setPlayerCategory', 'token-boss', { playerId: 'P0001', category: 1 }],
  ['saveRaceResults', 'token-p1', { championshipId: LIVE_ID, raceNumber: 1, tableNumber: 1, positions: [{ playerId: 'P0001', position: 1 }] }],
  ['saveRaceCards', 'token-p1', { championshipId: LIVE_ID, raceNumber: 1, playerId: 'P0001', cardIds: [] }],
  ['closeChampionship', 'token-boss', { championshipId: LIVE_ID, force: true }],
]

describe('every write invalidates the public home cache', () => {
  it.each(writes)('%s', (action, token, payload) => {
    const deps = buildDeps(liveWorld, { environment: 'production' })
    const removed: string[] = []
    const cache: Cache = { ...deps.cache, remove: (key) => void removed.push(key) }
    const response = post(handlerFor({ ...deps, cache }), action, token, payload)
    expect(response.ok).toBe(true)
    expect(removed).toContain(HOME_CACHE_KEY)
    expect(removed).toContain(TROPHY_ROOM_CACHE_KEY)
  })

  it('validate', () => {
    const world = {
      ...liveWorld,
      results: [raceResult(LIVE_ID, 1, 'P0001', 1, 1, { updatedBy: 'P0005' })],
    }
    const deps = buildDeps(world)
    const removed: string[] = []
    const cache: Cache = { ...deps.cache, remove: (key) => void removed.push(key) }
    const payload = { championshipId: LIVE_ID, raceNumber: 1, playerId: 'P0001', kind: 'position' }
    expect(post(handlerFor({ ...deps, cache }), 'validate', 'token-p2', payload).ok).toBe(true)
    expect(removed).toContain(HOME_CACHE_KEY)
  })
})

describe('forcePublish', () => {
  const homeJson = (deps: ReturnType<typeof buildDeps>): string =>
    JSON.stringify(dataOf(get(handlerFor(deps), 'getHome')))

  it('serves the stale home after a direct store change until the cache is forced', () => {
    const deps = buildDeps(liveWorld)
    const before = homeJson(deps)
    updateChampionship(deps, LIVE_ID, { name: 'Renamed in the spreadsheet' })

    expect(homeJson(deps)).toBe(before)

    forcePublish(deps)

    const after = homeJson(deps)
    expect(after).not.toBe(before)
    expect(after).toContain('Renamed in the spreadsheet')
  })

  it('drops the detail key of every championship', () => {
    const deps = buildDeps(liveWorld)
    const removed: string[] = []
    const cache: Cache = { ...deps.cache, remove: (key) => void removed.push(key) }

    forcePublish({ ...deps, cache })

    expect(removed).toContain(championshipCacheKey(LIVE_ID))
    expect(removed).toContain(HOME_CACHE_KEY)
  })
})
