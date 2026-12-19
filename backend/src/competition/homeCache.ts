import { invalidate, publicKey } from '../cache/cache'
import type { Deps } from '../deps'

export const HOME_CACHE_KEY = publicKey('getHome')
export const TROPHY_ROOM_CACHE_KEY = publicKey('getTrophyRoom')

// Every write that can change public data drops the home and the trophy room together.
export const invalidateHome = (deps: Pick<Deps, 'cache'>): void =>
  invalidate(deps.cache, [HOME_CACHE_KEY, TROPHY_ROOM_CACHE_KEY])
