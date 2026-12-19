import { describe, expect, it } from 'vitest'
import type { GetSessionResponse, UpdateProfileResponse } from '@shared/api/contract'
import {
  buildDeps,
  dataOf,
  defaultWorld,
  errorCodeOf,
  handlerFor,
  NOW,
  post,
} from '../testing/fixtures'
import { playersTable } from './tables'

describe('getSession', () => {
  it('returns the existing player, role and environment without creating anything', () => {
    const deps = buildDeps()
    const session = dataOf<GetSessionResponse>(post(handlerFor(deps), 'getSession', 'token-p1'))
    expect(session).toMatchObject({
      player: { playerId: 'P0001', email: 'player1@example.com' },
      isAdmin: false,
      environment: 'production',
    })
    expect(deps.store.readAll(playersTable)).toHaveLength(2)
  })

  it('creates the player on first login with the next correlative id and the token name', () => {
    const deps = buildDeps()
    const session = dataOf<GetSessionResponse>(post(handlerFor(deps), 'getSession', 'token-new'))
    expect(session.player).toMatchObject({ playerId: 'P0003', name: 'Newbie', alias: '' })
    expect(deps.store.readAll(playersTable).at(-1)).toMatchObject({
      email: 'new@example.com',
      createdAt: NOW.toISOString(),
    })
  })

  it('does not duplicate the player on repeated logins', () => {
    const deps = buildDeps()
    post(handlerFor(deps), 'getSession', 'token-new')
    post(handlerFor(deps), 'getSession', 'token-new')
    expect(deps.store.readAll(playersTable)).toHaveLength(3)
  })

  it('matches the existing player email case-insensitively and flags admins', () => {
    const deps = buildDeps({ ...defaultWorld, players: [{ ...defaultWorld.players![0]!, email: 'Boss@Example.com' }] })
    const session = dataOf<GetSessionResponse>(post(handlerFor(deps), 'getSession', 'token-boss'))
    expect(session.isAdmin).toBe(true)
    expect(deps.store.readAll(playersTable)).toHaveLength(1)
  })
})

describe('updateProfile', () => {
  it('trims and saves the alias on the caller row only', () => {
    const deps = buildDeps()
    const { player } = dataOf<UpdateProfileResponse>(
      post(handlerFor(deps), 'updateProfile', 'token-p1', { alias: '  Flash ' }),
    )
    expect(player).toMatchObject({ playerId: 'P0001', alias: 'Flash', displayName: 'Flash' })
    const rows = deps.store.readAll(playersTable)
    expect(rows.map((p) => p.alias)).toEqual(['Flash', 'Speedy'])
  })

  it('rejects an alias longer than 30 characters', () => {
    const deps = buildDeps()
    const response = post(handlerFor(deps), 'updateProfile', 'token-p1', { alias: 'x'.repeat(31) })
    expect(errorCodeOf(response)).toBe('INVALID_INPUT')
    expect(deps.store.readAll(playersTable)[0]!.alias).toBe('')
  })

  it('rejects a missing or non-string alias', () => {
    const handle = handlerFor(buildDeps())
    expect(errorCodeOf(post(handle, 'updateProfile', 'token-p1'))).toBe('INVALID_INPUT')
    expect(errorCodeOf(post(handle, 'updateProfile', 'token-p1', { alias: 3 }))).toBe('INVALID_INPUT')
  })

  it('answers NOT_FOUND when the caller has no player row yet', () => {
    const response = post(handlerFor(buildDeps()), 'updateProfile', 'token-new', { alias: 'a' })
    expect(errorCodeOf(response)).toBe('NOT_FOUND')
  })

  it('is visible in getHome right away (cache invalidated)', () => {
    const handle = handlerFor(buildDeps())
    post(handle, 'getHome')
    post(handle, 'updateProfile', 'token-p1', { alias: 'Flash' })
    const home = dataOf<{ registeredPlayers: { displayName: string }[] }>(post(handle, 'getHome'))
    expect(home.registeredPlayers.map((p) => p.displayName)).toContain('Flash')
  })
})
