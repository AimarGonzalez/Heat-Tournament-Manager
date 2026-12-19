import { describe, expect, it } from 'vitest'
import type { LiveResponse } from '@shared/api/contract'
import { changeLogTable } from '../audit/tables'
import {
  buildDeps,
  dataOf,
  errorCodeOf,
  handlerFor,
  LIVE_ID,
  NOW,
  playerCardRow,
  post,
  racingWorld,
  validationRow,
  type World,
} from '../testing/fixtures'
import { validationsTable } from '../validation/tables'
import { playerCardsTable } from './tables'

const payload = (overrides: object = {}) => ({
  championshipId: LIVE_ID,
  raceNumber: 1,
  playerId: 'P0001',
  cardIds: ['turbo-1', 'sponsor-1'],
  ...overrides,
})

const save = (token: string | undefined, body: object, world: World = racingWorld, environment?: 'test') => {
  const deps = buildDeps(world, { environment })
  return { deps, response: post(handlerFor(deps), 'saveRaceCards', token, body) }
}

describe('saveRaceCards authorization', () => {
  it('requires login', () => {
    expect(errorCodeOf(save(undefined, payload()).response)).toBe('UNAUTHENTICATED')
  })

  it('lets the player save their own cards', () => {
    expect(save('token-p1', payload()).response.ok).toBe(true)
  })

  it('lets a player seated at the same table save the cards of another', () => {
    expect(save('token-p2', payload()).response.ok).toBe(true)
  })

  it('forbids a player seated at another table', () => {
    const { deps, response } = save('token-p3', payload({ playerId: 'P0004' }))
    expect(errorCodeOf(response)).toBe('FORBIDDEN')
    expect(deps.store.readAll(playerCardsTable)).toEqual([])
  })

  it('forbids a player on the bench', () => {
    const world = { ...racingWorld, assignments: [] }
    expect(errorCodeOf(save('token-p1', payload(), world).response)).toBe('FORBIDDEN')
  })

  it('lets an admin save the cards of any seated player', () => {
    expect(save('token-boss', payload({ playerId: 'P0004' })).response.ok).toBe(true)
  })

  it('rejects the cards of a player who is not seated, even for an admin', () => {
    const world = { ...racingWorld, assignments: [] }
    expect(errorCodeOf(save('token-boss', payload(), world).response)).toBe('CONFLICT')
  })

  it('rejects an unregistered player', () => {
    expect(errorCodeOf(save('token-boss', payload({ playerId: 'P0999' })).response)).toBe('NOT_FOUND')
  })

  it('blocks participants in the test environment and lets admins in', () => {
    expect(errorCodeOf(save('token-p1', payload(), racingWorld, 'test').response)).toBe('FORBIDDEN')
    expect(save('token-boss', payload(), racingWorld, 'test').response.ok).toBe(true)
  })
})

describe('saveRaceCards input', () => {
  it.each([
    ['missing cardIds', { cardIds: undefined }],
    ['cardIds not strings', { cardIds: [1] }],
    ['race 0', { raceNumber: 0 }],
    ['race beyond raceCount', { raceNumber: 4 }],
    ['unknown card', { cardIds: ['nope'] }],
    ['inactive card', { cardIds: ['retired-1'] }],
    ['repeated card', { cardIds: ['sponsor-1', 'sponsor-1'] }],
    ['4 upgrade cards', { cardIds: ['turbo-1', 'brakes-1', 'tires-1', 'engine-1'] }],
  ])('rejects %s', (_name, overrides) => {
    const { deps, response } = save('token-p1', payload(overrides))
    expect(errorCodeOf(response)).toBe('INVALID_INPUT')
    expect(deps.store.readAll(playerCardsTable)).toEqual([])
  })

  it('accepts 3 upgrades plus any number of sponsors', () => {
    const cardIds = ['turbo-1', 'brakes-1', 'tires-1', 'sponsor-1', 'sponsor-2']
    expect(save('token-p1', payload({ cardIds })).response.ok).toBe(true)
  })

  it('answers NOT_FOUND for an unknown championship and CONFLICT when it is not in progress', () => {
    expect(errorCodeOf(save('token-p1', payload({ championshipId: 'nope' })).response)).toBe('NOT_FOUND')
    const closed = {
      ...racingWorld,
      championships: racingWorld.championships!.map((c) => ({ ...c, status: 'closed' as const })),
    }
    expect(errorCodeOf(save('token-p1', payload(), closed).response)).toBe('CONFLICT')
  })
})

describe('saveRaceCards effects', () => {
  it('stores one row per card with author and time, and returns the live championship', () => {
    const { deps, response } = save('token-p2', payload())
    expect(deps.store.readAll(playerCardsTable)).toEqual([
      { ...playerCardRow(1, 'P0001', 'turbo-1', 'P0002'), updatedAt: NOW.toISOString() },
      { ...playerCardRow(1, 'P0001', 'sponsor-1', 'P0002'), updatedAt: NOW.toISOString() },
    ])
    const { live } = dataOf<LiveResponse>(response)
    expect(live.cards).toHaveLength(1)
    expect(live.cards[0]).toMatchObject({
      raceNumber: 1,
      playerId: 'P0001',
      tableNumber: 1,
      cardIds: ['turbo-1', 'sponsor-1'],
      updatedBy: 'Speedy',
      isValidated: false,
    })
  })

  it('replaces the rows of that race and player without touching other races or players', () => {
    const world: World = {
      ...racingWorld,
      playerCards: [
        playerCardRow(1, 'P0001', 'turbo-1'),
        playerCardRow(2, 'P0001', 'brakes-1'),
        playerCardRow(1, 'P0002', 'sponsor-2'),
      ],
    }
    const { deps } = save('token-p1', payload({ cardIds: ['tires-1'] }), world)
    const rows = deps.store.readAll(playerCardsTable).map((r) => [r.raceNumber, r.playerId, r.cardId])
    expect(rows).toEqual(
      expect.arrayContaining([
        [2, 'P0001', 'brakes-1'],
        [1, 'P0002', 'sponsor-2'],
        [1, 'P0001', 'tires-1'],
      ]),
    )
    expect(rows).toHaveLength(3)
  })

  it('removes the cards when an empty selection is saved', () => {
    const world: World = { ...racingWorld, playerCards: [playerCardRow(1, 'P0001', 'turbo-1')] }
    const { deps } = save('token-p1', payload({ cardIds: [] }), world)
    expect(deps.store.readAll(playerCardsTable)).toEqual([])
  })

  it('writes the change to the ChangeLog', () => {
    const world: World = { ...racingWorld, playerCards: [playerCardRow(1, 'P0001', 'turbo-1')] }
    const { deps } = save('token-p1', payload({ cardIds: ['sponsor-1', 'brakes-1'] }), world)
    expect(deps.store.readAll(changeLogTable)).toEqual([
      {
        timestamp: NOW.toISOString(),
        actorId: 'P0001',
        entity: 'Cards',
        entityKey: `${LIVE_ID}|1|P0001`,
        oldValue: 'turbo-1',
        newValue: 'brakes-1,sponsor-1',
      },
    ])
  })

  it('clears only the cards validations of that race and player when the cards change (VAL-04)', () => {
    const world: World = {
      ...racingWorld,
      playerCards: [playerCardRow(1, 'P0001', 'turbo-1'), playerCardRow(2, 'P0001', 'turbo-1')],
      validations: [
        validationRow(1, 'P0001', 'cards', 'P0002'),
        validationRow(1, 'P0001', 'position', 'P0002'),
        validationRow(2, 'P0001', 'cards', 'P0002'),
        validationRow(1, 'P0002', 'cards', 'P0001'),
      ],
    }
    const { deps } = save('token-p1', payload({ cardIds: ['brakes-1'] }), world)
    expect(deps.store.readAll(validationsTable).map((v) => [v.raceNumber, v.playerId, v.kind])).toEqual([
      [1, 'P0001', 'position'],
      [2, 'P0001', 'cards'],
      [1, 'P0002', 'cards'],
    ])
  })

  it('keeps validations and the log untouched when the same cards are saved again', () => {
    const world: World = {
      ...racingWorld,
      playerCards: [playerCardRow(1, 'P0001', 'turbo-1'), playerCardRow(1, 'P0001', 'sponsor-1')],
      validations: [validationRow(1, 'P0001', 'cards', 'P0002')],
    }
    const { deps } = save('token-p1', payload({ cardIds: ['sponsor-1', 'turbo-1'] }), world)
    expect(deps.store.readAll(validationsTable)).toHaveLength(1)
    expect(deps.store.readAll(changeLogTable)).toEqual([])
  })

  it('invalidates the cached home so the live data is fresh', () => {
    const deps = buildDeps(racingWorld)
    const handle = handlerFor(deps)
    post(handle, 'getHome')
    post(handle, 'saveRaceCards', 'token-p1', payload())
    const home = dataOf<{ live: { currentCards: unknown[] } }>(post(handle, 'getHome'))
    expect(home.live.currentCards).toEqual([{ playerId: 'P0001', cardIds: ['turbo-1', 'sponsor-1'] }])
  })
})
