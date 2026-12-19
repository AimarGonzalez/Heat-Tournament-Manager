import { ok, type GetHomeResponse } from '@shared/api/contract'
import { cached, PUBLIC_CACHE_TTL_SECONDS, publicKey } from '../cache/cache'
import type { Deps } from '../deps'
import type { Handler } from '../http/handler'
import { listPlayers } from '../identity/service'
import { toPublicPlayer } from '../privacy/projections'
import { registeredPlayers } from '../registration/service'
import { getHomeChampionship, toPublicChampionship } from './service'

export const HOME_CACHE_KEY = publicKey('getHome')

const buildHome = (deps: Deps): GetHomeResponse => {
  const championship = getHomeChampionship(deps)
  return championship === null
    ? { championship: null, registeredPlayers: [] }
    : {
        championship: toPublicChampionship(deps, championship),
        registeredPlayers: registeredPlayers(deps, championship.championshipId, listPlayers(deps)).map(
          toPublicPlayer,
        ),
      }
}

export const getHome: Handler<'getHome'> = (deps) =>
  ok(cached(deps.cache, HOME_CACHE_KEY, PUBLIC_CACHE_TTL_SECONDS, () => buildHome(deps)))
