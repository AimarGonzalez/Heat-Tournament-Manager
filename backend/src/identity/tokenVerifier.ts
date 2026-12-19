import type { Cache } from '../cache/cache'

export type VerifiedIdentity = {
  readonly email: string
  readonly name: string
  readonly exp: number
}

export type TokenVerifier = (idToken: string) => VerifiedIdentity | null

export type FetchJson = (url: string) => unknown

type TokenInfo = {
  readonly aud?: unknown
  readonly email?: unknown
  readonly email_verified?: unknown
  readonly exp?: unknown
  readonly iss?: unknown
  readonly name?: unknown
}

const TOKENINFO_URL = 'https://oauth2.googleapis.com/tokeninfo?id_token='
const ISSUERS: readonly unknown[] = ['accounts.google.com', 'https://accounts.google.com']
const CACHE_PREFIX = 'idtoken:'

export const identityFromTokenInfo = (
  info: unknown,
  clientId: string,
  nowSeconds: number,
): VerifiedIdentity | null => {
  if (typeof info !== 'object' || info === null) return null
  const { aud, email, email_verified, exp, iss, name } = info as TokenInfo
  const expiresAt = Number(exp)
  const valid =
    aud === clientId &&
    ISSUERS.includes(iss) &&
    typeof email === 'string' &&
    email !== '' &&
    (email_verified === true || email_verified === 'true') &&
    Number.isFinite(expiresAt) &&
    expiresAt > nowSeconds
  return valid ? { email, name: typeof name === 'string' ? name : '', exp: expiresAt } : null
}

export const createTokenVerifier =
  (deps: {
    readonly fetchJson: FetchJson
    readonly cache: Cache
    readonly hash: (value: string) => string
    readonly clientId: string
    readonly nowSeconds: () => number
  }): TokenVerifier =>
  (idToken) => {
    if (idToken === '') return null
    const now = deps.nowSeconds()
    const key = CACHE_PREFIX + deps.hash(idToken)
    const hit = deps.cache.get(key)
    if (hit !== null) {
      const cachedIdentity = JSON.parse(hit) as VerifiedIdentity
      return cachedIdentity.exp > now ? cachedIdentity : null
    }
    const identity = verifyRemotely(deps, idToken, now)
    if (identity !== null) deps.cache.put(key, JSON.stringify(identity), identity.exp - now)
    return identity
  }

const verifyRemotely = (
  deps: { readonly fetchJson: FetchJson; readonly clientId: string },
  idToken: string,
  now: number,
): VerifiedIdentity | null => {
  try {
    return identityFromTokenInfo(
      deps.fetchJson(TOKENINFO_URL + encodeURIComponent(idToken)),
      deps.clientId,
      now,
    )
  } catch {
    return null
  }
}
