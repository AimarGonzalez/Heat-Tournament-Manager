import { invalidate, publicKey } from '../cache/cache'
import type { Deps } from '../deps'

export const HOME_CACHE_KEY = publicKey('getHome')

export const invalidateHome = (deps: Pick<Deps, 'cache'>): void =>
  invalidate(deps.cache, [HOME_CACHE_KEY])
