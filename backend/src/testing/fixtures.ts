import type {
  Admin,
  Championship,
  ChampionshipDate,
  Location,
  Card,
  Category,
  Player,
  PlayerCard,
  PointsRow,
  RaceResult,
  Registration,
  Season,
  TableAssignment,
  Validation,
} from '@shared/domain/types'
import type { Random } from '@shared/domain/random'
import type { Environment } from '@shared/api/contract'
import { createMemoryAvatarStore } from '../avatar/store'
import { createMemoryCache } from '../cache/memoryCache'
import { cardsTable, playerCardsTable } from '../cards/tables'
import { championshipDatesTable, championshipsTable, locationsTable, seasonsTable } from '../competition/tables'
import { categoriesTable, pointsRowsTable } from '../config/tables'
import type { Config, Deps } from '../deps'
import { adminsTable, playersTable } from '../identity/tables'
import type { TokenVerifier } from '../identity/tokenVerifier'
import { registrationsTable } from '../registration/tables'
import { resultsTable } from '../results/tables'
import { tableAssignmentsTable } from '../seating/tables'
import { validationsTable } from '../validation/tables'
import { createMemoryStore } from '../store/memoryStore'

export const madridFormat = (date: Date, pattern: string): string => {
  const [day = '', time = ''] = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Madrid',
    dateStyle: 'short',
    timeStyle: 'short',
  })
    .format(date)
    .split(' ')
  return pattern === 'yyyy-MM-dd' ? day : time
}

export const NOW = new Date('2027-01-10T10:00:00.000Z')

export const player = (n: number, overrides: Partial<Player> = {}): Player => ({
  playerId: `P${String(n).padStart(4, '0')}`,
  email: `player${n}@example.com`,
  name: `Player ${n}`,
  alias: '',
  category: null,
  avatarUrl: '',
  createdAt: '2027-01-01T00:00:00.000Z',
  ...overrides,
})

export const championship = (id: string, overrides: Partial<Championship> = {}): Championship => ({
  championshipId: id,
  seasonId: '2027',
  name: `Championship ${id}`,
  status: 'published',
  raceCount: 3,
  tableCount: 2,
  startedAt: null,
  closedAt: null,
  closedBy: null,
  forcedClose: false,
  ...overrides,
})

export const championshipDate = (
  championshipId: string,
  date: string,
  overrides: Partial<ChampionshipDate> = {},
): ChampionshipDate => ({
  dateId: `${championshipId}-${date}`,
  championshipId,
  date,
  startTime: '18:00',
  endTime: '21:00',
  locationId: 'bertran',
  circuit: 'A',
  ...overrides,
})

export const registration = (
  championshipId: string,
  playerId: string,
  overrides: Partial<Registration> = {},
): Registration => ({
  championshipId,
  playerId,
  registeredAt: '2027-01-02T00:00:00.000Z',
  source: 'web',
  paid: true,
  paidAt: '2027-01-03T00:00:00.000Z',
  ...overrides,
})

export const BERTRAN: Location = {
  locationId: 'bertran',
  name: 'Bertran',
  address: 'Calle 1',
  mapsUrl: 'https://maps.example.com/bertran',
}

export const ADMIN: Admin = { email: 'Boss@Example.com', name: 'Boss' }

export type World = {
  readonly players?: readonly Player[]
  readonly admins?: readonly Admin[]
  readonly championships?: readonly Championship[]
  readonly dates?: readonly ChampionshipDate[]
  readonly registrations?: readonly Registration[]
  readonly seasons?: readonly Season[]
  readonly assignments?: readonly TableAssignment[]
  readonly results?: readonly RaceResult[]
  readonly validations?: readonly Validation[]
  readonly points?: readonly PointsRow[]
  readonly categories?: readonly Category[]
  readonly cards?: readonly Card[]
  readonly playerCards?: readonly PlayerCard[]
}

export const DEFAULT_POINTS: readonly PointsRow[] = [
  { position: 1, points: 9 },
  { position: 2, points: 6 },
  { position: 3, points: 4 },
  { position: 4, points: 3 },
  { position: 5, points: 2 },
  { position: 6, points: 1 },
]

export const DEFAULT_CATEGORIES: readonly Category[] = [
  { category: 1, name: 'Alta' },
  { category: 2, name: 'Baja' },
]

export const seededRandom = (seed: number): Random => {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

export const seat = (
  championshipId: string,
  playerId: string,
  tableNumber: number | null,
): TableAssignment => ({ championshipId, playerId, tableNumber })

export const raceResult = (
  championshipId: string,
  raceNumber: number,
  playerId: string,
  tableNumber: number,
  position: number,
  overrides: Partial<RaceResult> = {},
): RaceResult => ({
  championshipId,
  raceNumber,
  playerId,
  tableNumber,
  position,
  updatedBy: playerId,
  updatedAt: '2027-01-09T00:00:00.000Z',
  ...overrides,
})

export const defaultWorld: World = {
  players: [player(1), player(2, { alias: 'Speedy' })],
  admins: [ADMIN],
  championships: [championship('2027-01')],
  dates: [championshipDate('2027-01', '2027-02-01'), championshipDate('2027-01', '2027-02-08')],
  registrations: [registration('2027-01', 'P0001'), registration('2027-01', 'P0002')],
}

export const tokens: Readonly<Record<string, { email: string; name: string }>> = {
  'token-p1': { email: 'player1@example.com', name: 'Player 1' },
  'token-new': { email: 'new@example.com', name: 'Newbie' },
  'token-boss': { email: 'boss@example.com', name: 'Boss' },
  'token-p2': { email: 'player2@example.com', name: 'Player 2' },
  'token-p3': { email: 'player3@example.com', name: 'Player 3' },
}

export const fakeVerifier: TokenVerifier = (idToken) => {
  const identity = tokens[idToken]
  return identity === undefined ? null : { ...identity, exp: 9999999999 }
}

export const buildDeps = (
  world: World = defaultWorld,
  options: { environment?: Environment; now?: Date; random?: Random } = {},
): Deps & { readonly store: ReturnType<typeof createMemoryStore> } => {
  const now = options.now ?? NOW
  const config: Config = { oauthClientId: 'client-id', environment: options.environment ?? 'production' }
  return {
    store: createMemoryStore({
      [playersTable.name]: world.players ?? [],
      [adminsTable.name]: world.admins ?? [],
      [championshipsTable.name]: world.championships ?? [],
      [championshipDatesTable.name]: world.dates ?? [],
      [locationsTable.name]: [BERTRAN],
      [registrationsTable.name]: world.registrations ?? [],
      [seasonsTable.name]: world.seasons ?? [],
      [tableAssignmentsTable.name]: world.assignments ?? [],
      [resultsTable.name]: world.results ?? [],
      [validationsTable.name]: world.validations ?? [],
      [pointsRowsTable.name]: world.points ?? DEFAULT_POINTS,
      [cardsTable.name]: world.cards ?? [],
      [playerCardsTable.name]: world.playerCards ?? [],
      [categoriesTable.name]: world.categories ?? DEFAULT_CATEGORIES,
    }),
    clock: () => now,
    random: options.random ?? seededRandom(1),
    formatDate: madridFormat,
    cache: createMemoryCache(() => now.getTime()),
    avatarStore: createMemoryAvatarStore(),
    config,
    tokenVerifier: fakeVerifier,
    logError: () => undefined,
  }
}

import type { ApiResponse } from '@shared/api/contract'
import type { RequestHandler } from '../http/body'
import { createRequestHandler } from '../http/router'

export const post = (
  handle: RequestHandler,
  action: string,
  idToken?: string,
  payload?: unknown,
): ApiResponse<unknown> => handle({ method: 'POST', action, idToken, payload })

export const get = (handle: RequestHandler, action: string): ApiResponse<unknown> =>
  handle({ method: 'GET', action })

export const handlerFor = (deps: Deps): RequestHandler => createRequestHandler(deps)

export const dataOf = <T>(response: ApiResponse<unknown>): T => {
  if (!response.ok) throw new Error(`Expected ok, got ${response.error.code}`)
  return response.data as T
}

export const errorCodeOf = (response: ApiResponse<unknown>): string | null =>
  response.ok ? null : response.error.code

export const LIVE_ID = '2027-01'

export const BOSS_PLAYER_EMAIL = 'boss@example.com'

// P0001 and P0002 at table 1, P0003 at table 2, P0004 on the bench; the admin has a player row but does not play.
export const liveWorld: World = {
  players: [
    player(1),
    player(2, { alias: 'Speedy' }),
    player(3),
    player(4),
    player(5, { email: BOSS_PLAYER_EMAIL, name: 'Boss' }),
  ],
  admins: [ADMIN],
  championships: [
    championship(LIVE_ID, { status: 'in_progress', raceCount: 3, tableCount: 2, startedAt: '2027-01-09T00:00:00.000Z' }),
  ],
  dates: [championshipDate(LIVE_ID, '2027-02-01')],
  registrations: ['P0001', 'P0002', 'P0003', 'P0004'].map((id) => registration(LIVE_ID, id)),
  assignments: [seat(LIVE_ID, 'P0001', 1), seat(LIVE_ID, 'P0002', 1), seat(LIVE_ID, 'P0003', 2)],
}

export const CARD_CATALOG: readonly Card[] = [
  { cardId: 'turbo-1', type: 'upgrade', name: 'Turbo', active: true },
  { cardId: 'brakes-1', type: 'upgrade', name: 'Brakes', active: true },
  { cardId: 'tires-1', type: 'upgrade', name: 'Tires', active: true },
  { cardId: 'engine-1', type: 'upgrade', name: 'Engine', active: true },
  { cardId: 'sponsor-1', type: 'sponsor', name: 'Sponsor 1', active: true },
  { cardId: 'sponsor-2', type: 'sponsor', name: 'Sponsor 2', active: true },
  { cardId: 'retired-1', type: 'upgrade', name: 'Retired', active: false },
]

// P0001, P0002, P0003 at table 1 and P0004 at table 2; results entered by the admin player P0005.
export const racingWorld: World = {
  ...liveWorld,
  assignments: [
    seat(LIVE_ID, 'P0001', 1),
    seat(LIVE_ID, 'P0002', 1),
    seat(LIVE_ID, 'P0003', 1),
    seat(LIVE_ID, 'P0004', 2),
  ],
  cards: CARD_CATALOG,
}

export const validationRow = (
  raceNumber: number,
  playerId: string,
  kind: Validation['kind'],
  validatorId: string,
): Validation => ({
  championshipId: LIVE_ID,
  raceNumber,
  playerId,
  kind,
  validatorId,
  validatedAt: '2027-01-09T00:00:00.000Z',
})

export const playerCardRow = (
  raceNumber: number,
  playerId: string,
  cardId: string,
  updatedBy = playerId,
): PlayerCard => ({
  championshipId: LIVE_ID,
  raceNumber,
  playerId,
  cardId,
  updatedBy,
  updatedAt: '2027-01-09T00:00:00.000Z',
})
