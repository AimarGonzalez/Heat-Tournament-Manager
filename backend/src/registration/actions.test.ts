import { describe, expect, it } from 'vitest'
import type { GetMyRegistrationResponse, RegisterResponse } from '@shared/api/contract'
import {
  buildDeps,
  championship,
  dataOf,
  defaultWorld,
  errorCodeOf,
  handlerFor,
  NOW,
  post,
} from '../testing/fixtures'
import { registrationsTable } from './tables'

const payload = { championshipId: '2027-01' }

describe('register', () => {
  it('registers a new player as web, unpaid, with the current time', () => {
    const deps = buildDeps()
    post(handlerFor(deps), 'getSession', 'token-new')
    const result = dataOf<RegisterResponse>(post(handlerFor(deps), 'register', 'token-new', payload))
    expect(result).toEqual({ registeredCount: 3, alreadyRegistered: false })
    expect(deps.store.readAll(registrationsTable).at(-1)).toEqual({
      championshipId: '2027-01',
      playerId: 'P0003',
      registeredAt: NOW.toISOString(),
      source: 'web',
      paid: false,
      paidAt: null,
    })
  })

  it('is idempotent and keeps the paid flag of an existing registration', () => {
    const deps = buildDeps()
    const result = dataOf<RegisterResponse>(post(handlerFor(deps), 'register', 'token-p1', payload))
    expect(result).toEqual({ registeredCount: 2, alreadyRegistered: true })
    expect(deps.store.readAll(registrationsTable)).toHaveLength(2)
    expect(deps.store.readAll(registrationsTable)[0]!.paid).toBe(true)
  })

  it.each(['draft', 'in_progress', 'closed'] as const)(
    'refuses championships in status %s with CONFLICT',
    (status) => {
      const deps = buildDeps({ ...defaultWorld, championships: [championship('2027-01', { status })] })
      expect(errorCodeOf(post(handlerFor(deps), 'register', 'token-p1', payload))).toBe('CONFLICT')
    },
  )

  it('validates the input and the existence of the championship and player', () => {
    const handle = handlerFor(buildDeps())
    expect(errorCodeOf(post(handle, 'register', 'token-p1', {}))).toBe('INVALID_INPUT')
    expect(errorCodeOf(post(handle, 'register', 'token-p1', { championshipId: 'zz' }))).toBe('NOT_FOUND')
    expect(errorCodeOf(post(handle, 'register', 'token-new', payload))).toBe('NOT_FOUND')
  })

  it('shows the new player in getHome immediately (cache invalidated)', () => {
    const handle = handlerFor(buildDeps())
    const before = dataOf<{ registeredPlayers: unknown[] }>(post(handle, 'getHome'))
    post(handle, 'getSession', 'token-new')
    post(handle, 'register', 'token-new', payload)
    const after = dataOf<{ registeredPlayers: unknown[] }>(post(handle, 'getHome'))
    expect([before.registeredPlayers.length, after.registeredPlayers.length]).toEqual([2, 3])
  })
})

describe('getMyRegistration', () => {
  it('returns registered and the own paid flag', () => {
    const result = dataOf<GetMyRegistrationResponse>(
      post(handlerFor(buildDeps()), 'getMyRegistration', 'token-p1', payload),
    )
    expect(result).toEqual({ registered: true, paid: true })
  })

  it('returns not registered with paid null, also for a player without row', () => {
    const deps = buildDeps()
    const handle = handlerFor(deps)
    expect(dataOf(post(handle, 'getMyRegistration', 'token-new', payload))).toEqual({
      registered: false,
      paid: null,
    })
  })

  it('only reveals the paid flag of the caller', () => {
    const deps = buildDeps({
      ...defaultWorld,
      registrations: [
        { ...defaultWorld.registrations![0]!, paid: false },
        { ...defaultWorld.registrations![1]!, paid: true },
      ],
    })
    const mine = dataOf<GetMyRegistrationResponse>(
      post(handlerFor(deps), 'getMyRegistration', 'token-p1', payload),
    )
    expect(mine.paid).toBe(false)
  })

  it('validates the input', () => {
    const handle = handlerFor(buildDeps())
    expect(errorCodeOf(post(handle, 'getMyRegistration', 'token-p1', {}))).toBe('INVALID_INPUT')
    expect(errorCodeOf(post(handle, 'getMyRegistration', 'token-p1', { championshipId: 'zz' }))).toBe(
      'NOT_FOUND',
    )
  })
})
