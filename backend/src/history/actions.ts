import { fail, ok, type HistoryEntry } from '@shared/api/contract'
import { cached, PUBLIC_CACHE_TTL_SECONDS } from '../cache/cache'
import { championshipCacheKey, HISTORY_CACHE_KEY } from '../competition/homeCache'
import { findChampionship, listChampionships } from '../competition/service'
import { readString, type Handler } from '../http/handler'
import { loadFinished, loadLive } from '../live/service'
import { closedChampionships } from './rules'

export const getHistory: Handler<'getHistory'> = (deps, _caller, payload) => {
  const seasonId = readString(payload, 'seasonId')
  const all = cached(deps.cache, HISTORY_CACHE_KEY, PUBLIC_CACHE_TTL_SECONDS, () =>
    closedChampionships(listChampionships(deps), null).map((championship): HistoryEntry => {
      const finished = loadFinished(deps, championship)
      return {
        championshipId: finished.championshipId,
        seasonId: finished.seasonId,
        name: finished.name,
        closedAt: finished.closedAt,
        podium: finished.podium,
      }
    }),
  )
  return ok({ championships: all.filter((entry) => seasonId === null || entry.seasonId === seasonId) })
}

export const getChampionship: Handler<'getChampionship'> = (deps, _caller, payload) => {
  const championshipId = readString(payload, 'championshipId')
  if (championshipId === null) return fail('INVALID_INPUT', 'Falta el campeonato')
  const championship = findChampionship(deps, championshipId)
  if (championship === null || championship.status !== 'closed') {
    return fail('NOT_FOUND', 'Campeonato no encontrado')
  }
  const body = cached(deps.cache, championshipCacheKey(championshipId), PUBLIC_CACHE_TTL_SECONDS, () => ({
    finished: loadFinished(deps, championship),
    detail: loadLive(deps, championship),
  }))
  return ok(body)
}
