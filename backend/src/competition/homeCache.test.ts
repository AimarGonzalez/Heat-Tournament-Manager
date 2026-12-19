import { describe, expect, it } from 'vitest'
import type { Cache } from '../cache/cache'
import { buildDeps, handlerFor, liveWorld, LIVE_ID, post } from '../testing/fixtures'
import { HOME_CACHE_KEY } from './homeCache'

const writes: readonly [string, string, unknown][] = [
  ['setTableCount', 'token-boss', { championshipId: LIVE_ID, tableCount: 3 }],
  ['assignTables', 'token-boss', { championshipId: LIVE_ID, mode: 'random' }],
  ['emptyTables', 'token-boss', { championshipId: LIVE_ID }],
  ['movePlayer', 'token-boss', { championshipId: LIVE_ID, playerId: 'P0001', tableNumber: null }],
  ['setPlayerCategory', 'token-boss', { playerId: 'P0001', category: 1 }],
  ['saveRaceResults', 'token-p1', { championshipId: LIVE_ID, raceNumber: 1, tableNumber: 1, positions: [{ playerId: 'P0001', position: 1 }] }],
]

describe('every write invalidates the public home cache', () => {
  it.each(writes)('%s', (action, token, payload) => {
    const deps = buildDeps(liveWorld, { environment: 'production' })
    const removed: string[] = []
    const cache: Cache = { ...deps.cache, remove: (key) => void removed.push(key) }
    const response = post(handlerFor({ ...deps, cache }), action, token, payload)
    expect(response.ok).toBe(true)
    expect(removed).toContain(HOME_CACHE_KEY)
  })
})
