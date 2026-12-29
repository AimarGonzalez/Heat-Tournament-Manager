import { invalidate, publicKey } from '../cache/cache'
import type { Deps } from '../deps'
import { championshipsTable } from './tables'

export const HOME_CACHE_KEY = publicKey('getHome')
export const TROPHY_ROOM_CACHE_KEY = publicKey('getTrophyRoom')
export const HISTORY_CACHE_KEY = publicKey('getHistory')

export const championshipCacheKey = (championshipId: string): string =>
  publicKey(`getChampionship:${championshipId}`)

// Every write that can change public data drops the home, the trophy room and the history together;
// pass the championship when it may already be closed so its detail page is dropped too.
export const invalidateHome = (deps: Pick<Deps, 'cache'>, championshipId?: string): void =>
  invalidate(deps.cache, [
    HOME_CACHE_KEY,
    TROPHY_ROOM_CACHE_KEY,
    HISTORY_CACHE_KEY,
    ...(championshipId === undefined ? [] : [championshipCacheKey(championshipId)]),
  ])

// Manual edits in the spreadsheet bypass the API, so the admin menu drops every public key at once.
export const forcePublish = (deps: Pick<Deps, 'cache' | 'store'>): void =>
  invalidate(deps.cache, [
    HOME_CACHE_KEY,
    TROPHY_ROOM_CACHE_KEY,
    HISTORY_CACHE_KEY,
    ...deps.store.readAll(championshipsTable).map((c) => championshipCacheKey(c.championshipId)),
  ])
