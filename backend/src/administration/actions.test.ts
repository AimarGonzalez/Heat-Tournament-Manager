import { describe, expect, it } from 'vitest'
import type {
  AdminRegistrationResponse,
  GetAdminOverviewResponse,
  GetHomeResponse,
  RemoveRegistrationResponse,
} from '@shared/api/contract'
import { changeLogTable } from '../audit/tables'
import { registrationsTable } from '../registration/tables'
import { tableAssignmentsTable } from '../seating/tables'
import {
  buildDeps,
  championship,
  championshipDate,
  dataOf,
  errorCodeOf,
  get,
  handlerFor,
  liveWorld,
  NOW,
  player,
  post,
  registration,
  seat,
  type World,
} from '../testing/fixtures'

const world: World = {
  ...liveWorld,
  players: [player(1, { category: 1 }), player(2), player(3), player(4), player(5, { email: 'boss@example.com', name: 'Boss' })],
  championships: [championship('open', { status: 'published' }), championship('old', { status: 'closed' })],
  registrations: [
    registration('open', 'P0001', { paid: false, paidAt: null }),
    registration('open', 'P0002', { paid: true, paidAt: '2027-01-03T00:00:00.000Z' }),
  ],
  assignments: [seat('open', 'P0001', 1), seat('open', 'P0002', 1), seat('other', 'P0001', 2)],
}

const run = (action: string, token: string | undefined, payload: object, w: World = world) => {
  const deps = buildDeps(w)
  return { deps, response: post(handlerFor(deps), action, token, payload) }
}

const key = { championshipId: 'open', playerId: 'P0001' }

describe('admin registration actions: permissions', () => {
  const cases: readonly [string, object][] = [
    ['getAdminOverview', { championshipId: 'open' }],
    ['setPaid', { ...key, paid: true }],
    ['adminRegister', { ...key, playerId: 'P0003' }],
    ['removeRegistration', key],
  ]

  it.each(cases)('%s forbids a participant and requires login', (action, payload) => {
    expect(errorCodeOf(run(action, 'token-p1', payload).response)).toBe('FORBIDDEN')
    expect(errorCodeOf(run(action, undefined, payload).response)).toBe('UNAUTHENTICATED')
  })
})

describe('getAdminOverview', () => {
  it('lists every player with email and category, and the registrations with payment', () => {
    const data = dataOf<GetAdminOverviewResponse>(run('getAdminOverview', 'token-boss', { championshipId: 'open' }).response)
    expect(data.players).toHaveLength(5)
    expect(data.players[0]).toMatchObject({ playerId: 'P0001', email: 'player1@example.com', category: 1 })
    expect(data.registrations.map((r) => [r.playerId, r.paid])).toEqual([['P0001', false], ['P0002', true]])
  })

  it('answers NOT_FOUND for an unknown championship', () => {
    expect(errorCodeOf(run('getAdminOverview', 'token-boss', { championshipId: 'nope' }).response)).toBe('NOT_FOUND')
  })

  it('keeps emails and payment out of the public home', () => {
    const deps = buildDeps(world)
    const body = JSON.stringify(get(handlerFor(deps), 'getHome'))
    expect(body).not.toContain('@example.com')
    expect(body).not.toContain('paidAt')
  })
})

describe('setPaid', () => {
  it('sets paidAt to now when marking paid and logs it', () => {
    const { deps, response } = run('setPaid', 'token-boss', { ...key, paid: true })
    expect(dataOf<AdminRegistrationResponse>(response).registration).toMatchObject({ paid: true, paidAt: NOW.toISOString() })
    expect(deps.store.readAll(registrationsTable)[0]).toMatchObject({ paid: true, paidAt: NOW.toISOString() })
    expect(deps.store.readAll(changeLogTable)).toHaveLength(1)
    expect(deps.store.readAll(changeLogTable)[0]).toMatchObject({ actorId: 'P0005', entity: 'Registration', entityKey: 'open|P0001' })
  })

  it('clears paidAt when unmarking', () => {
    const { response } = run('setPaid', 'token-boss', { ...key, playerId: 'P0002', paid: false })
    expect(dataOf<AdminRegistrationResponse>(response).registration).toMatchObject({ paid: false, paidAt: null })
  })

  it('does not change or log when nothing changes', () => {
    const { deps, response } = run('setPaid', 'token-boss', { ...key, playerId: 'P0002', paid: true })
    expect(dataOf<AdminRegistrationResponse>(response).registration.paidAt).toBe('2027-01-03T00:00:00.000Z')
    expect(deps.store.readAll(changeLogTable)).toEqual([])
  })

  it('answers NOT_FOUND when the player is not registered and INVALID_INPUT without paid', () => {
    expect(errorCodeOf(run('setPaid', 'token-boss', { ...key, playerId: 'P0003', paid: true }).response)).toBe('NOT_FOUND')
    expect(errorCodeOf(run('setPaid', 'token-boss', key).response)).toBe('INVALID_INPUT')
  })
})

describe('adminRegister', () => {
  const add = { championshipId: 'open', playerId: 'P0003' }

  it('registers manually unpaid and logs it', () => {
    const { deps, response } = run('adminRegister', 'token-boss', add)
    expect(dataOf<AdminRegistrationResponse>(response).registration).toEqual({
      championshipId: 'open',
      playerId: 'P0003',
      registeredAt: NOW.toISOString(),
      source: 'manual',
      paid: false,
      paidAt: null,
    })
    expect(deps.store.readAll(registrationsTable)).toHaveLength(3)
    expect(deps.store.readAll(changeLogTable)).toHaveLength(1)
  })

  it('is idempotent', () => {
    const deps = buildDeps(world)
    const handle = handlerFor(deps)
    post(handle, 'adminRegister', 'token-boss', add)
    const again = post(handle, 'adminRegister', 'token-boss', add)
    expect(again.ok).toBe(true)
    expect(deps.store.readAll(registrationsTable)).toHaveLength(3)
    expect(deps.store.readAll(changeLogTable)).toHaveLength(1)
  })

  it('keeps an existing registration untouched', () => {
    const { response } = run('adminRegister', 'token-boss', { championshipId: 'open', playerId: 'P0002' })
    expect(dataOf<AdminRegistrationResponse>(response).registration).toMatchObject({ source: 'web', paid: true })
  })

  it('rejects a closed championship, unknown championship and unknown player', () => {
    expect(errorCodeOf(run('adminRegister', 'token-boss', { ...add, championshipId: 'old' }).response)).toBe('CONFLICT')
    expect(errorCodeOf(run('adminRegister', 'token-boss', { ...add, championshipId: 'nope' }).response)).toBe('NOT_FOUND')
    expect(errorCodeOf(run('adminRegister', 'token-boss', { ...add, playerId: 'P9999' }).response)).toBe('NOT_FOUND')
  })

  it('adds the player to the registered list of the home', () => {
    const published: World = { ...world, championships: [championship('open', { status: 'published' })], dates: [championshipDate('open', '2027-02-01')] }
    const deps = buildDeps(published)
    const handle = handlerFor(deps)
    expect(dataOf<GetHomeResponse>(get(handle, 'getHome')).registeredPlayers).toHaveLength(2)
    post(handle, 'adminRegister', 'token-boss', { championshipId: 'open', playerId: 'P0003' })
    expect(dataOf<GetHomeResponse>(get(handle, 'getHome')).registeredPlayers).toHaveLength(3)
  })
})

describe('removeRegistration', () => {
  it('removes the registration and its table assignment of that championship only', () => {
    const { deps, response } = run('removeRegistration', 'token-boss', key)
    expect(dataOf<RemoveRegistrationResponse>(response).removed).toBe(true)
    expect(deps.store.readAll(registrationsTable).map((r) => r.playerId)).toEqual(['P0002'])
    expect(deps.store.readAll(tableAssignmentsTable).map((a) => `${a.championshipId}|${a.playerId}`)).toEqual([
      'open|P0002',
      'other|P0001',
    ])
    expect(deps.store.readAll(changeLogTable)).toHaveLength(1)
  })

  it('answers removed false when there is no registration, without logging', () => {
    const { deps, response } = run('removeRegistration', 'token-boss', { ...key, playerId: 'P0003' })
    expect(dataOf<RemoveRegistrationResponse>(response).removed).toBe(false)
    expect(deps.store.readAll(changeLogTable)).toEqual([])
  })

  it('rejects a closed championship', () => {
    expect(errorCodeOf(run('removeRegistration', 'token-boss', { ...key, championshipId: 'old' }).response)).toBe('CONFLICT')
  })

  it('drops the player from the registered list of the home', () => {
    const published: World = { ...world, championships: [championship('open', { status: 'published' })], dates: [championshipDate('open', '2027-02-01')] }
    const deps = buildDeps(published)
    const handle = handlerFor(deps)
    expect(dataOf<GetHomeResponse>(get(handle, 'getHome')).registeredPlayers).toHaveLength(2)
    post(handle, 'removeRegistration', 'token-boss', key)
    expect(dataOf<GetHomeResponse>(get(handle, 'getHome')).registeredPlayers).toHaveLength(1)
  })
})
