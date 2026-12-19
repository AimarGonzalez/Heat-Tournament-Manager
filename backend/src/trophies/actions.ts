import { fail, ok, type GetTrophyRoomResponse } from '@shared/api/contract'
import { cached, PUBLIC_CACHE_TTL_SECONDS } from '../cache/cache'
import { championshipsTable, seasonsTable } from '../competition/tables'
import { TROPHY_ROOM_CACHE_KEY } from '../competition/homeCache'
import { listPoints } from '../config/service'
import type { Deps } from '../deps'
import { readString, type Handler } from '../http/handler'
import { listPlayers } from '../identity/service'
import { resultsTable } from '../results/tables'
import { buildTrophyRoomData, pickSeason, type TrophyRoomData } from './service'

const loadTrophyRoomData = (deps: Deps): TrophyRoomData =>
  buildTrophyRoomData({
    seasons: deps.store.readAll(seasonsTable),
    championships: deps.store.readAll(championshipsTable),
    results: deps.store.readAll(resultsTable),
    players: listPlayers(deps),
    pointsTable: listPoints(deps),
  })

export const getTrophyRoom: Handler<'getTrophyRoom'> = (deps, _caller, payload) => {
  const requested = readString(payload, 'seasonId')
  const data = cached(deps.cache, TROPHY_ROOM_CACHE_KEY, PUBLIC_CACHE_TTL_SECONDS, () => loadTrophyRoomData(deps))
  const season = pickSeason(data.seasons, requested)
  if (requested !== null && season === null) return fail('NOT_FOUND', 'Temporada no encontrada')
  const response: GetTrophyRoomResponse = {
    season,
    seasons: data.seasons,
    entries: season === null ? [] : (data.entriesBySeason[season.seasonId] ?? []),
  }
  return ok(response)
}
