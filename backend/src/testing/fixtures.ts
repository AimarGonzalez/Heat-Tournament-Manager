import type {
  Admin,
  Championship,
  ChampionshipDate,
  Location,
  Player,
  Registration,
} from '@shared/domain/types'
import type { Environment } from '@shared/api/contract'
import { createMemoryCache } from '../cache/memoryCache'
import { championshipDatesTable, championshipsTable, locationsTable } from '../competition/tables'
import type { Config, Deps } from '../deps'
import { adminsTable, playersTable } from '../identity/tables'
import type { TokenVerifier } from '../identity/tokenVerifier'
import { registrationsTable } from '../registration/tables'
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
}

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
}

export const fakeVerifier: TokenVerifier = (idToken) => {
  const identity = tokens[idToken]
  return identity === undefined ? null : { ...identity, exp: 9999999999 }
}

export const buildDeps = (
  world: World = defaultWorld,
  options: { environment?: Environment; now?: Date } = {},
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
    }),
    clock: () => now,
    formatDate: madridFormat,
    cache: createMemoryCache(() => now.getTime()),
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
