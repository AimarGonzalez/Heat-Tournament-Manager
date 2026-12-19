import { describe, expect, it } from 'vitest'
import { ACTION_ACCESS, ACTION_NAMES, type ActionName } from '@shared/api/contract'
import { buildDeps, errorCodeOf, handlerFor, liveWorld, post } from '../testing/fixtures'
import type { Environment } from '@shared/api/contract'

const ADMIN_ACTIONS = ACTION_NAMES.filter((a) => ACTION_ACCESS[a] === 'admin')

const payloads: Readonly<Partial<Record<ActionName, unknown>>> = {
  startChampionship: { championshipId: '2027-01', raceCount: 2 },
  setTableCount: { championshipId: '2027-01', tableCount: 2 },
  assignTables: { championshipId: '2027-01', mode: 'random' },
  emptyTables: { championshipId: '2027-01' },
  movePlayer: { championshipId: '2027-01', playerId: 'P0001', tableNumber: 1 },
  setPlayerCategory: { playerId: 'P0001', category: 1 },
  getAdminOverview: { championshipId: '2027-01' },
  setPaid: { championshipId: '2027-01', playerId: 'P0001', paid: true },
  adminRegister: { championshipId: '2027-01', playerId: 'P0004' },
  removeRegistration: { championshipId: '2027-01', playerId: 'P0001' },
  generateDebugChampionship: { playerCount: 2, fillResults: false },
}

const run = (action: ActionName, token: string | undefined, environment: Environment) => {
  const deps = buildDeps(liveWorld, { environment })
  return errorCodeOf(post(handlerFor(deps), action, token, payloads[action]))
}

describe('admin actions permission matrix', () => {
  it('covers every admin action of the contract', () => {
    expect(ADMIN_ACTIONS.sort()).toEqual(Object.keys(payloads).sort())
  })

  describe.each(['production', 'test'] as const)('in %s', (environment) => {
    it.each(ADMIN_ACTIONS)('%s: anonymous gets UNAUTHENTICATED', (action) => {
      expect(run(action, undefined, environment)).toBe('UNAUTHENTICATED')
      expect(run(action, 'bad-token', environment)).toBe('UNAUTHENTICATED')
    })

    it.each(ADMIN_ACTIONS)('%s: a participant gets FORBIDDEN', (action) => {
      expect(run(action, 'token-p1', environment)).toBe('FORBIDDEN')
    })
  })

  it('does not change any data when a participant is refused', () => {
    const deps = buildDeps(liveWorld)
    const before = JSON.stringify(deps.store.snapshot())
    ADMIN_ACTIONS.forEach((action) => post(handlerFor(deps), action, 'token-p1', payloads[action]))
    expect(JSON.stringify(deps.store.snapshot())).toBe(before)
  })

  it.each(ADMIN_ACTIONS.filter((a) => a !== 'generateDebugChampionship' && a !== 'startChampionship'))(
    '%s: an admin is allowed in production',
    (action) => {
      expect(run(action, 'token-boss', 'production')).toBeNull()
    },
  )

  it('generateDebugChampionship: an admin is FORBIDDEN in production and allowed in test', () => {
    expect(run('generateDebugChampionship', 'token-boss', 'production')).toBe('FORBIDDEN')
    expect(run('generateDebugChampionship', 'token-boss', 'test')).toBeNull()
  })
})

describe('session actions permission matrix', () => {
  it('saveRaceResults requires login', () => {
    const handle = handlerFor(buildDeps(liveWorld))
    expect(errorCodeOf(post(handle, 'saveRaceResults', undefined, {}))).toBe('UNAUTHENTICATED')
  })

  it('in test, saveRaceResults is closed to participants', () => {
    const handle = handlerFor(buildDeps(liveWorld, { environment: 'test' }))
    expect(errorCodeOf(post(handle, 'saveRaceResults', 'token-p1', {}))).toBe('FORBIDDEN')
  })
})
