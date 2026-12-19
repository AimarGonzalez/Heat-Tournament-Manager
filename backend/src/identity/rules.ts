import type { Player } from '@shared/domain/types'

export const MAX_ALIAS_LENGTH = 30

export const normalizeEmail = (email: string): string => email.trim().toLowerCase()

export const sameEmail = (a: string, b: string): boolean => normalizeEmail(a) === normalizeEmail(b)

export const nextPlayerId = (existingIds: readonly string[]): string => {
  const highest = existingIds
    .map((id) => /^P(\d+)$/.exec(id))
    .reduce((max, match) => (match === null ? max : Math.max(max, Number(match[1]))), 0)
  return `P${String(highest + 1).padStart(4, '0')}`
}

export const validateAlias = (
  input: unknown,
): { readonly ok: true; readonly alias: string } | { readonly ok: false; readonly message: string } => {
  if (typeof input !== 'string') return { ok: false, message: 'alias must be a string' }
  const alias = input.trim()
  return alias.length > MAX_ALIAS_LENGTH
    ? { ok: false, message: `alias must have at most ${MAX_ALIAS_LENGTH} characters` }
    : { ok: true, alias }
}

export const buildNewPlayer = (
  playerId: string,
  identity: { readonly email: string; readonly name: string },
  createdAt: string,
): Player => ({
  playerId,
  email: identity.email.trim(),
  name: identity.name.trim() === '' ? identity.email.split('@')[0] ?? '' : identity.name.trim(),
  alias: '',
  category: null,
  avatarUrl: '',
  createdAt,
})
