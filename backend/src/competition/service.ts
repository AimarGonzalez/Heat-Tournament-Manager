import type { PublicChampionship } from '@shared/api/contract'
import { selectHomeChampionship } from '@shared/domain/championships'
import type { Championship } from '@shared/domain/types'
import { today, type Deps } from '../deps'
import { championshipDatesTable, championshipsTable, locationsTable } from './tables'

export const findChampionship = (
  deps: Pick<Deps, 'store'>,
  championshipId: string,
): Championship | null =>
  deps.store.readAll(championshipsTable).find((c) => c.championshipId === championshipId) ?? null

export const toPublicChampionship = (
  deps: Pick<Deps, 'store'>,
  championship: Championship,
): PublicChampionship => {
  const locations = deps.store.readAll(locationsTable)
  const dates = deps.store
    .readAll(championshipDatesTable)
    .filter((d) => d.championshipId === championship.championshipId)
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
  return {
    championshipId: championship.championshipId,
    seasonId: championship.seasonId,
    name: championship.name,
    status: championship.status,
    dates: dates.map((d) => ({
      dateId: d.dateId,
      date: d.date,
      startTime: d.startTime,
      endTime: d.endTime,
      circuit: d.circuit,
      location: locations.find((l) => l.locationId === d.locationId) ?? null,
    })),
  }
}

export const getHomeChampionship = (deps: Pick<Deps, 'store' | 'clock' | 'formatDate'>): Championship | null =>
  selectHomeChampionship(
    deps.store.readAll(championshipsTable),
    deps.store.readAll(championshipDatesTable),
    today(deps),
  )
