import type { Validation, ValidationKind } from './types'

export type ValidationKey = {
  readonly championshipId: string
  readonly raceNumber: number
  readonly playerId: string
  readonly kind: ValidationKind
}

export type CannotValidateReason = 'is_subject' | 'entered_data' | 'different_table' | 'already_validated'

export type CanValidateResult =
  | { readonly allowed: true }
  | { readonly allowed: false; readonly reason: CannotValidateReason }

export type CanValidateInput = {
  readonly validatorId: string
  readonly validatorTableNumber: number | null
  readonly subject: {
    readonly playerId: string
    readonly tableNumber: number | null
    readonly enteredBy: string
  }
  readonly existing: readonly Pick<Validation, 'validatorId'>[]
}

export type ValidationStatus = {
  readonly validatorIds: readonly string[]
  readonly count: number
  readonly isValidated: boolean
}

export const REQUIRED_VALIDATIONS = 2

const matchesKey = (validation: Validation, key: ValidationKey): boolean =>
  validation.championshipId === key.championshipId &&
  validation.raceNumber === key.raceNumber &&
  validation.playerId === key.playerId &&
  validation.kind === key.kind

export const canValidate = ({ validatorId, validatorTableNumber, subject, existing }: CanValidateInput): CanValidateResult => {
  if (validatorId === subject.playerId) return { allowed: false, reason: 'is_subject' }
  if (validatorId === subject.enteredBy) return { allowed: false, reason: 'entered_data' }
  if (validatorTableNumber === null || subject.tableNumber === null || validatorTableNumber !== subject.tableNumber) {
    return { allowed: false, reason: 'different_table' }
  }
  if (existing.some((v) => v.validatorId === validatorId)) return { allowed: false, reason: 'already_validated' }
  return { allowed: true }
}

export const validationStatus = (validations: readonly Validation[], key: ValidationKey): ValidationStatus => {
  const validatorIds = [...new Set(validations.filter((v) => matchesKey(v, key)).map((v) => v.validatorId))]
  return { validatorIds, count: validatorIds.length, isValidated: validatorIds.length >= REQUIRED_VALIDATIONS }
}

export const clearValidationsOnEdit = (validations: readonly Validation[], key: ValidationKey): readonly Validation[] =>
  validations.filter((v) => !matchesKey(v, key))
