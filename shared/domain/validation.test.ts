import { describe, expect, it } from 'vitest'
import type { Validation } from './types'
import {
  canValidate,
  clearValidationsOnEdit,
  validationStatus,
  type CanValidateInput,
  type ValidationKey,
} from './validation'

const key: ValidationKey = { championshipId: 'C1', raceNumber: 1, playerId: 'P1', kind: 'position' }

const validation = (overrides: Partial<Validation> = {}): Validation => ({
  ...key,
  validatorId: 'V1',
  validatedAt: '2026-01-01T00:00:00Z',
  ...overrides,
})

const input = (overrides: Partial<CanValidateInput> = {}): CanValidateInput => ({
  validatorId: 'P2',
  validatorTableNumber: 1,
  subject: { playerId: 'P1', tableNumber: 1, enteredBy: 'P3' },
  existing: [],
  ...overrides,
})

describe('canValidate', () => {
  it('allows a player from the same table who is neither subject nor author', () => {
    expect(canValidate(input())).toEqual({ allowed: true })
  })

  it('rejects a validator from a different table', () => {
    expect(canValidate(input({ validatorTableNumber: 2 }))).toEqual({ allowed: false, reason: 'different_table' })
  })

  it('rejects a validator without table', () => {
    expect(canValidate(input({ validatorTableNumber: null }))).toEqual({ allowed: false, reason: 'different_table' })
  })

  it('rejects when the subject has no table', () => {
    const subject = { playerId: 'P1', tableNumber: null, enteredBy: 'P3' }

    expect(canValidate(input({ subject }))).toEqual({ allowed: false, reason: 'different_table' })
  })

  it('rejects the subject validating their own data', () => {
    expect(canValidate(input({ validatorId: 'P1' }))).toEqual({ allowed: false, reason: 'is_subject' })
  })

  it('rejects whoever entered the data', () => {
    expect(canValidate(input({ validatorId: 'P3' }))).toEqual({ allowed: false, reason: 'entered_data' })
  })

  it('rejects a validator who already validated', () => {
    expect(canValidate(input({ existing: [{ validatorId: 'P2' }] }))).toEqual({
      allowed: false,
      reason: 'already_validated',
    })
  })

  it('allows a second validator after another one validated', () => {
    expect(canValidate(input({ existing: [{ validatorId: 'P4' }] }))).toEqual({ allowed: true })
  })
})

describe('validationStatus', () => {
  it('is not validated without validations', () => {
    expect(validationStatus([], key)).toEqual({ validatorIds: [], count: 0, isValidated: false })
  })

  it('is not validated with one validation', () => {
    expect(validationStatus([validation()], key).isValidated).toBe(false)
  })

  it('is validated with two distinct validators', () => {
    const status = validationStatus([validation(), validation({ validatorId: 'V2' })], key)

    expect(status).toEqual({ validatorIds: ['V1', 'V2'], count: 2, isValidated: true })
  })

  it('counts a repeated validator once', () => {
    expect(validationStatus([validation(), validation()], key).count).toBe(1)
  })

  it('ignores other races, players, kinds and championships', () => {
    const others = [
      validation({ raceNumber: 2 }),
      validation({ playerId: 'P9' }),
      validation({ kind: 'cards' }),
      validation({ championshipId: 'C2' }),
    ]

    expect(validationStatus(others, key).count).toBe(0)
  })
})

describe('clearValidationsOnEdit', () => {
  it('removes only the rows of the edited key', () => {
    const kept = [validation({ raceNumber: 2 }), validation({ kind: 'cards' })]

    const result = clearValidationsOnEdit([validation(), validation({ validatorId: 'V2' }), ...kept], key)

    expect(result).toEqual(kept)
  })

  it('does not mutate its input', () => {
    const all = [validation()]

    clearValidationsOnEdit(all, key)

    expect(all).toHaveLength(1)
  })
})
