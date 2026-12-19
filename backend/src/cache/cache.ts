export interface Cache {
  get(key: string): string | null
  put(key: string, value: string, ttlSeconds: number): void
  remove(key: string): void
}

export const PUBLIC_CACHE_TTL_SECONDS = 60

export const publicKey = (name: string): string => `public:${name}`

export const cached = <T>(cache: Cache, key: string, ttlSeconds: number, compute: () => T): T => {
  const hit = cache.get(key)
  if (hit !== null) return JSON.parse(hit) as T
  const value = compute()
  cache.put(key, JSON.stringify(value), ttlSeconds)
  return value
}

export const invalidate = (cache: Cache, keys: readonly string[]): void =>
  keys.forEach((key) => cache.remove(key))
