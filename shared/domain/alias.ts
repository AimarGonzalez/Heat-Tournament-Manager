import type { Result } from './tables'

export const MAX_ALIAS_LENGTH = 30

export type AliasError = 'too_long'

export const validateAlias = (raw: string): Result<string, AliasError> => {
  const value = raw.trim()
  return value.length > MAX_ALIAS_LENGTH ? { ok: false, error: 'too_long' } : { ok: true, value }
}
