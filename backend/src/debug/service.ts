import { assignRandomly } from '@shared/domain/tables'
import type { Championship, ChampionshipDate, Location, Season } from '@shared/domain/types'
import { startChampionshipRows } from '../competition/lifecycle'
import { listChampionships } from '../competition/service'
import { championshipDatesTable, championshipsTable, locationsTable, seasonsTable } from '../competition/tables'
import { today, type Deps } from '../deps'
import { listPlayers } from '../identity/service'
import { playersTable } from '../identity/tables'
import { registrationsTable } from '../registration/tables'
import { appendResults } from '../results/service'
import { loadSeats, saveSeats } from '../seating/service'
import {
  buildDebugPlayers,
  buildDebugRegistrations,
  DEBUG_RACE_COUNT,
  DEBUG_TABLE_COUNT,
  nextChampionshipId,
  nextSeasonId,
  randomRaceResults,
} from './rules'

const DEBUG_LOCATION: Location = {
  locationId: 'debug',
  name: 'Debug',
  address: 'Debug street 1',
  mapsUrl: 'https://maps.example.invalid/debug',
}

const currentSeasonId = (deps: Deps): string => {
  const seasons = deps.store.readAll(seasonsTable)
  const current = seasons.find((s) => s.isCurrent)
  if (current !== undefined) return current.seasonId
  const year = today(deps).slice(0, 4)
  const season: Season = {
    seasonId: nextSeasonId(year, seasons.map((s) => s.seasonId)),
    name: year,
    isCurrent: true,
  }
  deps.store.append(seasonsTable, season)
  return season.seasonId
}

const debugLocationId = (deps: Deps): string => {
  const first = deps.store.readAll(locationsTable)[0]
  if (first !== undefined) return first.locationId
  deps.store.append(locationsTable, DEBUG_LOCATION)
  return DEBUG_LOCATION.locationId
}

const fillAllRaces = (deps: Deps, championshipId: string): void => {
  const seats = assignRandomly(loadSeats(deps, championshipId), DEBUG_TABLE_COUNT, deps.random)
  saveSeats(deps, seats)
  const updatedAt = deps.clock().toISOString()
  Array.from({ length: DEBUG_RACE_COUNT }, (_, i) => i + 1).forEach((raceNumber) =>
    appendResults(deps, randomRaceResults(championshipId, raceNumber, seats, deps.random, updatedAt)),
  )
}

export const createDebugChampionship = (
  deps: Deps,
  playerCount: number,
  fillResults: boolean,
): string =>
  deps.store.withLock(() => {
    const now = deps.clock().toISOString()
    const players = buildDebugPlayers(playerCount, listPlayers(deps).map((p) => p.playerId), now)
    players.forEach((player) => deps.store.append(playersTable, player))
    const seasonId = currentSeasonId(deps)
    const championshipId = nextChampionshipId(
      seasonId,
      listChampionships(deps).map((c) => c.championshipId),
    )
    const championship: Championship = {
      championshipId,
      seasonId,
      name: `Debug ${championshipId}`,
      status: 'published',
      raceCount: DEBUG_RACE_COUNT,
      tableCount: DEBUG_TABLE_COUNT,
      startedAt: null,
      closedAt: null,
      closedBy: null,
      forcedClose: false,
    }
    const date: ChampionshipDate = {
      eventId: `event-${today(deps)}`,
      championshipId,
      date: today(deps),
      startTime: '18:00',
      endTime: '21:00',
      locationId: debugLocationId(deps),
      circuit: 'Debug circuit',
    }
    deps.store.append(championshipsTable, championship)
    deps.store.append(championshipDatesTable, date)
    buildDebugRegistrations(championshipId, players, now).forEach((r) =>
      deps.store.append(registrationsTable, r),
    )
    if (fillResults) {
      startChampionshipRows(deps, championship, DEBUG_RACE_COUNT)
      fillAllRaces(deps, championshipId)
    }
    return championshipId
  })
