import type { Player } from '@shared/domain/types'

export const normalizeEmail = (email: string): string => email.trim().toLowerCase()

export const sameEmail = (a: string, b: string): boolean => normalizeEmail(a) === normalizeEmail(b)

export const nextPlayerId = (existingIds: readonly string[]): string => {
  const highest = existingIds
    .map((id) => /^P(\d+)$/.exec(id))
    .reduce((max, match) => (match === null ? max : Math.max(max, Number(match[1]))), 0)
  return `P${String(highest + 1).padStart(4, '0')}`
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
