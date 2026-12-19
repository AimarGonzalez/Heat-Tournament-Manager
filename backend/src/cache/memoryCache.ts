import type { Cache } from './cache'

export const createMemoryCache = (nowMs: () => number): Cache => {
  let entries: Readonly<Record<string, { readonly value: string; readonly expiresAt: number }>> = {}
  return {
    get: (key) => {
      const entry = entries[key]
      return entry !== undefined && entry.expiresAt > nowMs() ? entry.value : null
    },
    put: (key, value, ttlSeconds) => {
      entries = { ...entries, [key]: { value, expiresAt: nowMs() + ttlSeconds * 1000 } }
    },
    remove: (key) => {
      entries = Object.fromEntries(Object.entries(entries).filter(([k]) => k !== key))
    },
  }
}
