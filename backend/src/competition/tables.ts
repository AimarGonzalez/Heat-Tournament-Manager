import type { Championship, ChampionshipDate, Location, Season } from '@shared/domain/types'
import { defineTable } from '../store/table'

export const championshipsTable = defineTable<Championship>('Championships', {
  championshipId: 'text',
  seasonId: 'text',
  name: 'text',
  status: 'text',
  raceCount: 'int',
  tableCount: 'int',
  startedAt: 'nullableTimestamp',
  closedAt: 'nullableTimestamp',
  closedBy: 'nullableText',
  forcedClose: 'bool',
})

export const championshipDatesTable = defineTable<ChampionshipDate>('ChampionshipDates', {
  dateId: 'text',
  championshipId: 'text',
  date: 'date',
  startTime: 'time',
  endTime: 'time',
  locationId: 'text',
  circuit: 'text',
})

export const locationsTable = defineTable<Location>('Locations', {
  locationId: 'text',
  name: 'text',
  address: 'text',
  mapsUrl: 'text',
})

export const seasonsTable = defineTable<Season>('Seasons', {
  seasonId: 'text',
  name: 'text',
  isCurrent: 'bool',
})
