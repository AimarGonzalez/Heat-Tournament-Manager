import type { Result } from '@shared/domain/tables'

const field = (payload: unknown, key: string): unknown =>
  typeof payload === 'object' && payload !== null ? (payload as Record<string, unknown>)[key] : undefined

export const readInteger = (payload: unknown, key: string): number | null => {
  const value = field(payload, key)
  return typeof value === 'number' && Number.isInteger(value) ? value : null
}

export const readBoolean = (payload: unknown, key: string): boolean | null => {
  const value = field(payload, key)
  return typeof value === 'boolean' ? value : null
}

// The key must be present: `null` is a valid value, a missing key is not.
export const readNullableInteger = (payload: unknown, key: string): Result<number | null, null> => {
  const value = field(payload, key)
  if (value === null) return { ok: true, value: null }
  return typeof value === 'number' && Number.isInteger(value)
    ? { ok: true, value }
    : { ok: false, error: null }
}

export const readEntries = (
  payload: unknown,
  key: string,
): readonly { readonly playerId: string; readonly position: number }[] | null => {
  const value = field(payload, key)
  if (!Array.isArray(value)) return null
  const entries = value.map((item: unknown) => {
    const playerId = field(item, 'playerId')
    const position = field(item, 'position')
    return typeof playerId === 'string' && typeof position === 'number' ? { playerId, position } : null
  })
  return entries.every((entry) => entry !== null) ? (entries as { playerId: string; position: number }[]) : null
}

export const readStringArray = (payload: unknown, key: string): readonly string[] | null => {
  const value = field(payload, key)
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
    ? (value as readonly string[])
    : null
}
