import type { Random } from '@shared/domain/random'
import { createMemoryAvatarStore } from '../../backend/src/avatar/store'
import { createMemoryCache } from '../../backend/src/cache/memoryCache'
import {
  championshipDatesTable,
  championshipsTable,
  locationsTable,
  seasonsTable,
} from '../../backend/src/competition/tables'
import { cardsTable, playerCardsTable } from '../../backend/src/cards/tables'
import { categoriesTable, pointsRowsTable } from '../../backend/src/config/tables'
import type { Clock, Deps } from '../../backend/src/deps'
import { adminsTable, playersTable } from '../../backend/src/identity/tables'
import type { TokenVerifier } from '../../backend/src/identity/tokenVerifier'
import { registrationsTable } from '../../backend/src/registration/tables'
import { resultsTable } from '../../backend/src/results/tables'
import { tableAssignmentsTable } from '../../backend/src/seating/tables'
import { createMemoryStore } from '../../backend/src/store/memoryStore'
import type { TableStore } from '../../backend/src/store/table'
import { validationsTable } from '../../backend/src/validation/tables'
import { playerIdFromMockToken } from './mockData'
import type { MockDataset } from './mockData'

const FAR_FUTURE_SECONDS = 9_999_999_999

const madridFormat = (date: Date, pattern: string): string => {
  const [day = '', time = ''] = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Madrid',
    dateStyle: 'short',
    timeStyle: 'short',
  })
    .format(date)
    .split(' ')
  return pattern === 'yyyy-MM-dd' ? day : time
}

const storeFrom = (dataset: MockDataset): TableStore =>
  createMemoryStore({
    [playersTable.name]: dataset.players,
    [adminsTable.name]: dataset.admins,
    [seasonsTable.name]: dataset.seasons,
    [championshipsTable.name]: dataset.championships,
    [championshipDatesTable.name]: dataset.dates,
    [locationsTable.name]: dataset.locations,
    [registrationsTable.name]: dataset.registrations,
    [categoriesTable.name]: dataset.categories,
    [pointsRowsTable.name]: dataset.points,
    [tableAssignmentsTable.name]: dataset.assignments,
    [resultsTable.name]: dataset.results,
    [validationsTable.name]: dataset.validations,
    [cardsTable.name]: dataset.cards,
    [playerCardsTable.name]: dataset.playerCards,
  })

const mockTokenVerifier =
  (store: TableStore): TokenVerifier =>
  (idToken) => {
    const playerId = playerIdFromMockToken(idToken)
    const found = store.readAll(playersTable).find((candidate) => candidate.playerId === playerId)
    return found === undefined
      ? null
      : { email: found.email, name: found.name, exp: FAR_FUTURE_SECONDS }
  }

export type MockDepsInput = {
  readonly dataset: MockDataset
  readonly now: Clock
  readonly random: Random
}

export const createMockDeps = ({ dataset, now, random }: MockDepsInput): Deps => {
  const store = storeFrom(dataset)
  return {
    store,
    clock: now,
    random,
    formatDate: madridFormat,
    tokenVerifier: mockTokenVerifier(store),
    cache: createMemoryCache(() => now().getTime()),
    avatarStore: createMemoryAvatarStore(),
    config: { environment: dataset.environment, oauthClientId: 'mock', openTestEnvironment: true },
    logError: (error) => console.error(error),
  }
}
