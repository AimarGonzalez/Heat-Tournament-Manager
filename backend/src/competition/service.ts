import type { PublicChampionship } from '@shared/api/contract'
import { selectHomeChampionship } from '@shared/domain/championships'
import type { Championship } from '@shared/domain/types'
import { today, type Deps } from '../deps'
import { inProgressChampionship } from './rules'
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
      eventId: d.eventId,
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

export const listChampionships = (deps: Pick<Deps, 'store'>): readonly Championship[] =>
  deps.store.readAll(championshipsTable)

export const findLiveChampionship = (deps: Pick<Deps, 'store'>): Championship | null =>
  inProgressChampionship(listChampionships(deps))

export const updateChampionship = (
  deps: Pick<Deps, 'store'>,
  championshipId: string,
  patch: Partial<Championship>,
): void => {
  deps.store.update(championshipsTable, (c) => c.championshipId === championshipId, patch)
}

export const lastClosedChampionship = (deps: Pick<Deps, 'store'>): Championship | null =>
  [...listChampionships(deps)]
    .filter((c) => c.status === 'closed')
    .sort(
      (a, b) =>
        (b.closedAt ?? '').localeCompare(a.closedAt ?? '') ||
        b.championshipId.localeCompare(a.championshipId),
    )[0] ?? null
