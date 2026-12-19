import type { ApiResponse, GetHomeResponse, LiveChampionship } from '@shared/api/contract'
import type { Season } from '@shared/domain/types'
import { createRequestHandler } from '../http/router'
import type { RequestHandler } from '../http/body'
import { changeLogTable } from '../audit/tables'
import type { Deps } from '../deps'
import type { TokenVerifier } from '../identity/tokenVerifier'
import {
  CARD_CATALOG,
  buildDeps,
  championship,
  championshipDate,
  dataOf,
  seededRandom,
  NOW,
  type World,
} from '../testing/fixtures'

export const CHAMPIONSHIP_ID = '2027-01'
export const NEXT_CHAMPIONSHIP_ID = '2027-02'
export const PLAYER_COUNT = 8
export const RACE_COUNT = 3

export const playerId = (n: number): string => `P${String(n).padStart(4, '0')}`
export const playerToken = (n: number): string => `token-player-${n}`
export const BOSS = 'token-boss'
export const BOSS_PLAYER_ID = playerId(PLAYER_COUNT + 1)

const identities: Readonly<Record<string, { email: string; name: string }>> = {
  [BOSS]: { email: 'boss@example.com', name: 'Boss' },
  ...Object.fromEntries(
    Array.from({ length: PLAYER_COUNT }, (_, i) => [
      playerToken(i + 1),
      { email: `player${i + 1}@example.com`, name: `Player ${i + 1}` },
    ]),
  ),
}

const verifier: TokenVerifier = (idToken) => {
  const identity = identities[idToken]
  return identity === undefined ? null : { ...identity, exp: 9999999999 }
}

const SEASON: Season = { seasonId: '2027', name: 'Temporada 2027', isCurrent: true }

const world: World = {
  admins: [{ email: 'Boss@Example.com', name: 'Boss' }],
  seasons: [SEASON],
  championships: [
    championship(CHAMPIONSHIP_ID, { raceCount: 3, tableCount: 0 }),
    championship(NEXT_CHAMPIONSHIP_ID),
  ],
  dates: [
    championshipDate(CHAMPIONSHIP_ID, '2027-02-01'),
    championshipDate(CHAMPIONSHIP_ID, '2027-02-08'),
    championshipDate(NEXT_CHAMPIONSHIP_ID, '2027-03-01'),
  ],
  cards: CARD_CATALOG,
}

export type Api = {
  readonly call: (action: string, token?: string, payload?: unknown) => ApiResponse<unknown>
  readonly data: <T>(action: string, token?: string, payload?: unknown) => T
  readonly publicResponses: () => readonly ApiResponse<unknown>[]
  readonly changeLog: () => readonly { actorId: string; entity: string; oldValue: string; newValue: string }[]
}

// Actions whose responses are private to the caller by design (own email, payment state).
const PRIVATE_ACTIONS: readonly string[] = [
  'getSession',
  'setPlayerCategory',
  'getAdminOverview',
  'setPaid',
  'adminRegister',
  'getMyRegistration',
  'updateProfile',
  'uploadAvatar',
  'removeAvatar',
]

export const createApi = (): Api => {
  const base = buildDeps(world, { now: NOW, random: seededRandom(7) })
  const deps: Deps & { readonly store: typeof base.store } = { ...base, tokenVerifier: verifier }
  const handle: RequestHandler = createRequestHandler(deps)
  const recorded: ApiResponse<unknown>[] = []
  const call: Api['call'] = (action, token, payload) => {
    const response = handle({ method: 'POST', action, idToken: token, payload })
    if (!PRIVATE_ACTIONS.includes(action)) recorded.push(response)
    return response
  }
  return {
    call,
    data: (action, token, payload) => dataOf(call(action, token, payload)),
    publicResponses: () => recorded,
    changeLog: () => deps.store.readAll(changeLogTable),
  }
}

export const range = (count: number): readonly number[] => Array.from({ length: count }, (_, i) => i + 1)

export const live = (response: unknown): LiveChampionship => (response as { live: LiveChampionship }).live

export const getHome = (api: Api): GetHomeResponse => api.data<GetHomeResponse>('getHome')

// Players 1-4 are category 1 (table 1) and players 5-8 category 2 (table 2).
export const setUpChampionship = (api: Api, raceCount: number): void => {
  range(PLAYER_COUNT).forEach((n) => {
    api.data('getSession', playerToken(n))
    api.data('register', playerToken(n), { championshipId: CHAMPIONSHIP_ID })
  })
  api.data('getSession', BOSS)
  range(PLAYER_COUNT).forEach((n) => {
    api.data('setPlayerCategory', BOSS, { playerId: playerId(n), category: n <= 4 ? 1 : 2 })
  })
  api.data('startChampionship', BOSS, { championshipId: CHAMPIONSHIP_ID, raceCount })
  api.data('setTableCount', BOSS, { championshipId: CHAMPIONSHIP_ID, tableCount: 2 })
  api.data('assignTables', BOSS, { championshipId: CHAMPIONSHIP_ID, mode: 'category' })
}

// position of player n in each race, by race number
export const POSITIONS: Readonly<Record<number, Readonly<Record<number, number>>>> = {
  1: { 1: 2, 2: 1, 3: 3, 4: 4, 5: 1, 6: 2, 7: 3, 8: 4 },
  2: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 1, 6: 2, 7: 3, 8: 4 },
  3: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 2, 6: 1, 7: 3, 8: 4 },
}

export const tablePlayers = (table: number): readonly number[] => (table === 1 ? [1, 2, 3, 4] : [5, 6, 7, 8])

export const savePositions = (
  api: Api,
  token: string,
  raceNumber: number,
  table: number,
  positions: Readonly<Record<number, number>>,
) =>
  api.call('saveRaceResults', token, {
    championshipId: CHAMPIONSHIP_ID,
    raceNumber,
    tableNumber: table,
    positions: tablePlayers(table).map((n) => ({ playerId: playerId(n), position: positions[n] })),
  })

// The table's first player enters the data, so the two validators are the next two table-mates who are not the subject.
export const validatorsFor = (table: number, subject: number): readonly number[] => {
  const [author = 0, ...others] = tablePlayers(table)
  return [author, ...others].filter((n) => n !== subject && n !== author).slice(0, 2)
}
