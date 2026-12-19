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
  raceResult,
  seat,
  validationRow,
  type World,
} from '../testing/fixtures'
import { validationsTable } from './tables'

const ENTERED_BY_ADMIN = { updatedBy: 'P0005' }
const world: World = {
  ...racingWorld,
  results: [
    raceResult(LIVE_ID, 1, 'P0001', 1, 1, ENTERED_BY_ADMIN),
    raceResult(LIVE_ID, 1, 'P0002', 1, 2, ENTERED_BY_ADMIN),
    raceResult(LIVE_ID, 1, 'P0003', 1, 3, { updatedBy: 'P0002' }),
    raceResult(LIVE_ID, 1, 'P0004', 2, 1, ENTERED_BY_ADMIN),
  ],
  playerCards: [playerCardRow(1, 'P0001', 'turbo-1', 'P0005')],
}

const body = (overrides: object = {}) => ({
  championshipId: LIVE_ID,
  raceNumber: 1,
  playerId: 'P0001',
  kind: 'position',
  ...overrides,
})

const run = (token: string | undefined, payload: object, w: World = world, environment?: 'test') => {
  const deps = buildDeps(w, { environment })
  return { deps, response: post(handlerFor(deps), 'validate', token, payload) }
}

describe('validate authorization', () => {
  it('requires login', () => {
    expect(errorCodeOf(run(undefined, body()).response)).toBe('UNAUTHENTICATED')
  })

  it('lets a table mate validate a position', () => {
    const { deps, response } = run('token-p2', body())
    expect(response.ok).toBe(true)
    expect(deps.store.readAll(validationsTable)).toEqual([
      { championshipId: LIVE_ID, raceNumber: 1, playerId: 'P0001', kind: 'position', validatorId: 'P0002', validatedAt: NOW.toISOString() },
    ])
  })

  it.each([
    ['their own data', 'token-p1', body(), 'tus propios datos'],
    ['data they entered', 'token-p2', body({ playerId: 'P0003' }), 'has introducido'],
    ['another table', 'token-p3', body({ playerId: 'P0004' }), 'misma mesa'],
    ['as the admin who entered it', 'token-boss', body(), 'has introducido'],
  ])('forbids validating %s with a clear message', (_name, token, payload, message) => {
    const { deps, response } = run(token, payload)
    expect(errorCodeOf(response)).toBe('FORBIDDEN')
    expect(!response.ok && response.error.message).toContain(message)
    expect(deps.store.readAll(validationsTable)).toEqual([])
  })

  it('forbids validating twice', () => {
    const withOne: World = { ...world, validations: [validationRow(1, 'P0001', 'position', 'P0002')] }
    const { response } = run('token-p2', body(), withOne)
    expect(errorCodeOf(response)).toBe('FORBIDDEN')
    expect(!response.ok && response.error.message).toContain('Ya has')
  })

  it('forbids a bench player (no table)', () => {
    const benched: World = { ...world, results: world.results!.filter((r) => r.playerId !== 'P0002'), assignments: world.assignments!.filter((a) => a.playerId !== 'P0002') }
    expect(errorCodeOf(run('token-p2', body(), benched).response)).toBe('FORBIDDEN')
  })

  it('blocks participants in the test environment', () => {
    expect(errorCodeOf(run('token-p2', body(), world, 'test').response)).toBe('FORBIDDEN')
  })
})

describe('validate tables', () => {
  it('uses the table of the validator row in that race, not the current seat', () => {
    const moved: World = {
      ...world,
      assignments: [seat(LIVE_ID, 'P0001', 1), seat(LIVE_ID, 'P0002', 2), seat(LIVE_ID, 'P0003', 1), seat(LIVE_ID, 'P0004', 2)],
    }
    expect(run('token-p2', body(), moved).response.ok).toBe(true)
  })

  it('uses the table saved with the result for the subject, not the current seat', () => {
    const moved: World = {
      ...world,
      assignments: [seat(LIVE_ID, 'P0001', 2), seat(LIVE_ID, 'P0002', 1), seat(LIVE_ID, 'P0003', 1), seat(LIVE_ID, 'P0004', 2)],
    }
    expect(run('token-p2', body(), moved).response.ok).toBe(true)
  })

  it('falls back to the current seat of a validator without a result in that race', () => {
    const noOwnRow: World = { ...world, results: world.results!.filter((r) => r.playerId !== 'P0002') }
    expect(run('token-p2', body(), noOwnRow).response.ok).toBe(true)
  })
})

describe('validate data and input', () => {
  it('answers NOT_FOUND when the position or the cards do not exist', () => {
    expect(errorCodeOf(run('token-p2', body({ raceNumber: 2 })).response)).toBe('NOT_FOUND')
    expect(errorCodeOf(run('token-p2', body({ kind: 'cards', playerId: 'P0002' })).response)).toBe('NOT_FOUND')
  })

  it('validates cards entered by someone else', () => {
    const { deps, response } = run('token-p2', body({ kind: 'cards' }))
    expect(response.ok).toBe(true)
    expect(deps.store.readAll(validationsTable)[0]).toMatchObject({ kind: 'cards', playerId: 'P0001', validatorId: 'P0002' })
  })

  it('forbids validating cards the caller entered', () => {
    const own: World = { ...world, playerCards: [playerCardRow(1, 'P0001', 'turbo-1', 'P0002')] }
    expect(errorCodeOf(run('token-p2', body({ kind: 'cards' }), own).response)).toBe('FORBIDDEN')
  })

  it.each([
    ['missing kind', { kind: undefined }],
    ['unknown kind', { kind: 'other' }],
    ['race 0', { raceNumber: 0 }],
    ['race beyond raceCount', { raceNumber: 9 }],
    ['missing player', { playerId: undefined }],
  ])('rejects %s', (_name, overrides) => {
    expect(errorCodeOf(run('token-p2', body(overrides)).response)).toBe('INVALID_INPUT')
  })

  it('rejects a championship that is not in progress', () => {
    const closed = { ...world, championships: world.championships!.map((c) => ({ ...c, status: 'closed' as const })) }
    expect(errorCodeOf(run('token-p2', body(), closed).response)).toBe('CONFLICT')
    expect(errorCodeOf(run('token-p2', body({ championshipId: 'nope' })).response)).toBe('NOT_FOUND')
  })
})

describe('validate effects', () => {
  it('shows who validated and marks the position validated at 2 validations (VAL-02, VAL-03)', () => {
    const handle = handlerFor(buildDeps(world))
    const first = dataOf<LiveResponse>(post(handle, 'validate', 'token-p2', body())).live
    expect(first.results.find((r) => r.playerId === 'P0001')).toMatchObject({ validatorIds: ['P0002'], isValidated: false })
    const second = dataOf<LiveResponse>(post(handle, 'validate', 'token-p3', body())).live
    expect(second.results.find((r) => r.playerId === 'P0001')).toMatchObject({
      validatorIds: ['P0002', 'P0003'],
      isValidated: true,
    })
  })

  it('marks cards validated at 2 validations (VAL-06)', () => {
    const handle = handlerFor(buildDeps(world))
    post(handle, 'validate', 'token-p2', body({ kind: 'cards' }))
    const { live } = dataOf<LiveResponse>(post(handle, 'validate', 'token-p3', body({ kind: 'cards' })))
    expect(live.cards[0]).toMatchObject({ validatorIds: ['P0002', 'P0003'], isValidated: true })
  })

  it('logs the validation', () => {
    const { deps } = run('token-p2', body())
    expect(deps.store.readAll(changeLogTable)).toEqual([
      {
        timestamp: NOW.toISOString(),
        actorId: 'P0002',
        entity: 'Validation',
        entityKey: `${LIVE_ID}|1|P0001|position`,
        oldValue: '',
        newValue: 'P0002',
      },
    ])
  })

  it('clears position validations when the result is edited again (VAL-04)', () => {
    const deps = buildDeps(world)
    const handle = handlerFor(deps)
    post(handle, 'validate', 'token-p2', body())
    post(handle, 'saveRaceResults', 'token-p1', {
      championshipId: LIVE_ID,
      raceNumber: 1,
      tableNumber: 1,
      positions: [
        { playerId: 'P0001', position: 2 },
        { playerId: 'P0002', position: 1 },
        { playerId: 'P0003', position: 3 },
      ],
    })
    expect(deps.store.readAll(validationsTable)).toEqual([])
  })
})
