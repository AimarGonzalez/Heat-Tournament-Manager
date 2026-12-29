import type { Environment } from '@shared/api/contract'
import type {
  Admin,
  Card,
  Category,
  Championship,
  ChampionshipDate,
  Location,
  Player,
  PlayerCard,
  PointsRow,
  RaceResult,
  Registration,
  Season,
  TableAssignment,
  Validation,
} from '@shared/domain/types'

export type MockDataset = {
  readonly environment: Environment
  readonly players: readonly Player[]
  readonly admins: readonly Admin[]
  readonly seasons: readonly Season[]
  readonly championships: readonly Championship[]
  readonly dates: readonly ChampionshipDate[]
  readonly locations: readonly Location[]
  readonly registrations: readonly Registration[]
  readonly categories: readonly Category[]
  readonly points: readonly PointsRow[]
  readonly assignments: readonly TableAssignment[]
  readonly results: readonly RaceResult[]
  readonly cards: readonly Card[]
  readonly playerCards: readonly PlayerCard[]
  readonly validations: readonly Validation[]
}

export type MockLoginUser = { readonly idToken: string; readonly label: string }

const DAY_MS = 24 * 60 * 60 * 1000

export const mockIdToken = (playerId: string): string => `mock:${playerId}`

export const playerIdFromMockToken = (idToken: string): string | null =>
  idToken.startsWith('mock:') ? idToken.slice('mock:'.length) : null

const isAdmin = (dataset: MockDataset, player: Player): boolean =>
  dataset.admins.some((admin) => admin.email.toLowerCase() === player.email.toLowerCase())

export const mockLoginUsers = (dataset: MockDataset): readonly MockLoginUser[] =>
  dataset.players.map((player) => ({
    idToken: mockIdToken(player.playerId),
    label: isAdmin(dataset, player) ? `${player.name} (admin)` : player.name,
  }))

const pad = (value: number): string => String(value).padStart(2, '0')

const isoDay = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const inDays = (now: Date, days: number): string => isoDay(new Date(now.getTime() + days * DAY_MS))

const player = (
  playerId: string,
  name: string,
  alias: string,
  category: number | null,
  createdAt: string,
): Player => ({
  playerId,
  name,
  alias,
  category,
  avatarUrl: '',
  email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
  createdAt,
})

const location: Location = {
  locationId: 'L0001',
  name: 'Club de Mesa Central',
  address: 'Calle Mayor 1, Madrid',
  mapsUrl: 'https://maps.google.com/?q=Calle+Mayor+1+Madrid',
}

const date = (
  championshipId: string,
  suffix: string,
  day: string,
  circuit: string,
): ChampionshipDate => ({
  eventId: `event-${championshipId}-${suffix}`,
  championshipId,
  date: day,
  startTime: '18:00',
  endTime: '22:00',
  locationId: location.locationId,
  circuit,
})

const championship = (
  championshipId: string,
  name: string,
  overrides: Partial<Championship> = {},
): Championship => ({
  championshipId,
  seasonId: 'S0001',
  name,
  status: 'published',
  raceCount: 3,
  tableCount: 2,
  startedAt: null,
  closedAt: null,
  closedBy: null,
  forcedClose: false,
  ...overrides,
})

const registration = (
  championshipId: string,
  playerId: string,
  paid: boolean,
  registeredAt: string,
): Registration => ({
  championshipId,
  playerId,
  registeredAt,
  source: 'web',
  paid,
  paidAt: paid ? registeredAt : null,
})

const categories: readonly Category[] = [
  { category: 1, name: 'Alta' },
  { category: 2, name: 'Media' },
  { category: 3, name: 'Baja' },
]

const points: readonly PointsRow[] = [
  { position: 1, points: 9 },
  { position: 2, points: 6 },
  { position: 3, points: 4 },
  { position: 4, points: 3 },
  { position: 5, points: 2 },
  { position: 6, points: 1 },
]

const season: Season = { seasonId: 'S0001', name: 'Temporada 2030', isCurrent: true }
const olderSeason: Season = { seasonId: 'S0000', name: 'Temporada 2029', isCurrent: false }

const cards: readonly Card[] = [
  { cardId: 'K01', type: 'upgrade', name: 'Neumáticos blandos', active: true },
  { cardId: 'K02', type: 'upgrade', name: 'Alerón trasero', active: true },
  { cardId: 'K03', type: 'upgrade', name: 'Motor reforzado', active: true },
  { cardId: 'K04', type: 'upgrade', name: 'Frenos de carbono', active: true },
  { cardId: 'K05', type: 'sponsor', name: 'Patrocinador Aceros', active: true },
  { cardId: 'K06', type: 'sponsor', name: 'Patrocinador Lácteos', active: true },
]

const playerCard = (
  raceNumber: number,
  playerId: string,
  cardId: string,
  updatedBy: string,
  updatedAt: string,
): PlayerCard => ({ championshipId: 'C0000', raceNumber, playerId, cardId, updatedBy, updatedAt })

const positionValidation = (
  raceNumber: number,
  playerId: string,
  validatorId: string,
  validatedAt: string,
): Validation => ({
  championshipId: 'C0000',
  raceNumber,
  playerId,
  kind: 'position',
  validatorId,
  validatedAt,
})

const ADMIN_PLAYER = (createdAt: string) => player('P0001', 'Ana Admin', '', null, createdAt)

const result = (
  championshipId: string,
  raceNumber: number,
  tableNumber: number,
  playerId: string,
  position: number,
  updatedAt: string,
): RaceResult => ({
  championshipId,
  raceNumber,
  playerId,
  tableNumber,
  position,
  updatedBy: playerId,
  updatedAt,
})

const LIVE_ID = 'C0000'
const TABLE_ONE = ['P0002', 'P0003', 'P0004', 'P0005'] as const
const TABLE_TWO = ['P0006', 'P0007', 'P0008', 'P0009'] as const

const tableResults = (
  raceNumber: number,
  tableNumber: number,
  playerIds: readonly string[],
  updatedAt: string,
): readonly RaceResult[] =>
  playerIds.map((playerId, index) =>
    result(LIVE_ID, raceNumber, tableNumber, playerId, index + 1, updatedAt),
  )

const CLOSED_ID = 'C0002'
const OLDER_ID = 'C0003'
const ALL_PLAYERS = [...TABLE_ONE, ...TABLE_TWO] as const

const closedResults = (
  championshipId: string,
  order: readonly string[],
  updatedAt: string,
): readonly RaceResult[] =>
  order.map((playerId, index) =>
    result(championshipId, 1, index < 4 ? 1 : 2, playerId, (index % 4) + 1, updatedAt),
  )

export const createMockDataset = (now: Date): MockDataset => {
  const createdAt = now.toISOString()
  const players: readonly Player[] = [
    ADMIN_PLAYER(createdAt),
    player('P0002', 'Bruno Pérez', 'Rayo', 1, createdAt),
    player('P0003', 'Carla Gómez', '', 1, createdAt),
    player('P0004', 'Diego Ruiz', 'Dieguito', 1, createdAt),
    player('P0005', 'Elena Sanz', '', 1, createdAt),
    player('P0006', 'Fran López', 'Turbo', 2, createdAt),
    player('P0007', 'Gema Ortiz', '', 2, createdAt),
    player('P0008', 'Hugo Vidal', '', 3, createdAt),
    player('P0009', 'Irene Soto', 'Chispa', 3, createdAt),
  ]
  const liveIds = [...TABLE_ONE, ...TABLE_TWO]
  return {
    environment: 'production',
    players,
    admins: [{ email: 'ana.admin@example.com', name: 'Ana Admin' }],
    seasons: [olderSeason, season],
    championships: [
      championship(LIVE_ID, 'Campeonato de Invierno', {
        status: 'in_progress',
        startedAt: createdAt,
      }),
      championship('C0001', 'Campeonato de Primavera'),
      championship(CLOSED_ID, 'Campeonato de Otoño', {
        status: 'closed',
        raceCount: 1,
        startedAt: '2029-11-10T18:00:00.000Z',
        closedAt: '2029-11-10T22:00:00.000Z',
        closedBy: 'P0001',
      }),
      championship(OLDER_ID, 'Campeonato de Verano', {
        seasonId: 'S0000',
        status: 'closed',
        raceCount: 1,
        startedAt: '2029-07-10T18:00:00.000Z',
        closedAt: '2029-07-10T22:00:00.000Z',
        closedBy: 'P0001',
      }),
    ],
    dates: [
      date(LIVE_ID, 'D1', inDays(now, 0), 'Interlagos'),
      date(LIVE_ID, 'D2', inDays(now, 21), 'Spa'),
      date('C0001', 'D1', inDays(now, 7), 'Monza'),
      date('C0001', 'D2', inDays(now, 14), 'Suzuka'),
    ],
    locations: [location],
    registrations: [
      ...liveIds.map((playerId) => registration(LIVE_ID, playerId, true, createdAt)),
      ...ALL_PLAYERS.map((playerId) => registration(CLOSED_ID, playerId, true, createdAt)),
      registration('C0001', 'P0002', true, createdAt),
      registration('C0001', 'P0003', false, createdAt),
      registration('C0001', 'P0004', false, createdAt),
    ],
    categories,
    points,
    assignments: [
      ...TABLE_ONE.map((playerId) => ({ championshipId: LIVE_ID, playerId, tableNumber: 1 })),
      ...TABLE_TWO.map((playerId) => ({ championshipId: LIVE_ID, playerId, tableNumber: 2 })),
      ...TABLE_ONE.map((playerId) => ({ championshipId: CLOSED_ID, playerId, tableNumber: 1 })),
      ...TABLE_TWO.map((playerId) => ({ championshipId: CLOSED_ID, playerId, tableNumber: 2 })),
    ],
    results: [
      ...tableResults(1, 1, TABLE_ONE, createdAt),
      ...tableResults(1, 2, TABLE_TWO, createdAt),
      ...tableResults(2, 1, [...TABLE_ONE].reverse(), createdAt),
      ...closedResults(CLOSED_ID, ALL_PLAYERS, '2029-11-10T20:00:00.000Z'),
      ...closedResults(OLDER_ID, [...ALL_PLAYERS].reverse(), '2029-07-10T20:00:00.000Z'),
    ],
    cards,
    playerCards: [
      playerCard(1, 'P0002', 'K01', 'P0002', createdAt),
      playerCard(1, 'P0002', 'K02', 'P0002', createdAt),
      playerCard(1, 'P0003', 'K05', 'P0003', createdAt),
      playerCard(2, 'P0002', 'K03', 'P0002', createdAt),
    ],
    validations: [
      positionValidation(1, 'P0002', 'P0003', createdAt),
      positionValidation(1, 'P0002', 'P0004', createdAt),
      positionValidation(1, 'P0003', 'P0002', createdAt),
    ],
  }
}

export const createMockDebugDataset = (now: Date): MockDataset => {
  const createdAt = now.toISOString()
  return {
    environment: 'test',
    players: [
      ADMIN_PLAYER(createdAt),
      player('P0901', 'Tester Uno', 'Probador', null, createdAt),
    ],
    admins: [{ email: 'ana.admin@example.com', name: 'Ana Admin' }],
    seasons: [season],
    championships: [championship('C0001', 'Campeonato de PRUEBAS')],
    dates: [date('C0001', 'D1', inDays(now, 7), 'Monza')],
    locations: [location],
    registrations: [registration('C0001', 'P0901', false, createdAt)],
    categories,
    points,
    assignments: [],
    results: [],
    cards,
    playerCards: [],
    validations: [],
  }
}
