import type { PrivatePlayer, PublicChampionship } from '@shared/api/contract'

export type MockRegistration = { readonly playerId: string; readonly paid: boolean }

export type MockDataset = {
  readonly environment: 'production' | 'test'
  readonly championship: PublicChampionship | null
  readonly players: readonly PrivatePlayer[]
  readonly adminIds: readonly string[]
  readonly registrations: readonly MockRegistration[]
}

export type MockLoginUser = { readonly idToken: string; readonly label: string }

const DAY_MS = 24 * 60 * 60 * 1000

export const mockIdToken = (playerId: string): string => `mock:${playerId}`

export const playerIdFromMockToken = (idToken: string): string | null =>
  idToken.startsWith('mock:') ? idToken.slice('mock:'.length) : null

export const mockLoginUsers = (dataset: MockDataset): readonly MockLoginUser[] =>
  dataset.players.map((player) => ({
    idToken: mockIdToken(player.playerId),
    label: dataset.adminIds.includes(player.playerId) ? `${player.name} (admin)` : player.name,
  }))

const pad = (value: number): string => String(value).padStart(2, '0')

const isoDay = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const player = (playerId: string, name: string, alias: string): PrivatePlayer => ({
  playerId,
  name,
  alias,
  displayName: alias === '' ? name : alias,
  avatarUrl: '',
  email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
  category: null,
})

const location = {
  locationId: 'L0001',
  name: 'Club de Mesa Central',
  address: 'Calle Mayor 1, Madrid',
  mapsUrl: 'https://maps.google.com/?q=Calle+Mayor+1+Madrid',
}

const championship = (name: string, now: Date): PublicChampionship => ({
  championshipId: 'C0001',
  seasonId: 'S0001',
  name,
  status: 'published',
  dates: [
    {
      dateId: 'D0001',
      date: isoDay(new Date(now.getTime() + 7 * DAY_MS)),
      startTime: '18:00',
      endTime: '22:00',
      circuit: 'Monza',
      location,
    },
    {
      dateId: 'D0002',
      date: isoDay(new Date(now.getTime() + 14 * DAY_MS)),
      startTime: '18:00',
      endTime: '22:00',
      circuit: 'Suzuka',
      location,
    },
  ],
})

export const createMockDataset = (now: Date): MockDataset => ({
  environment: 'production',
  championship: championship('Campeonato de Primavera', now),
  players: [
    player('P0001', 'Ana Admin', ''),
    player('P0002', 'Bruno Pérez', 'Rayo'),
    player('P0003', 'Carla Gómez', ''),
    player('P0004', 'Diego Ruiz', 'Dieguito'),
    player('P0005', 'Elena Sanz', ''),
    player('P0006', 'Fran López', 'Turbo'),
  ],
  adminIds: ['P0001'],
  registrations: [
    { playerId: 'P0002', paid: true },
    { playerId: 'P0003', paid: false },
    { playerId: 'P0004', paid: false },
  ],
})

export const createMockDebugDataset = (now: Date): MockDataset => ({
  environment: 'test',
  championship: championship('Campeonato de PRUEBAS', now),
  players: [player('P0001', 'Ana Admin', ''), player('P0901', 'Tester Uno', 'Probador')],
  adminIds: ['P0001'],
  registrations: [{ playerId: 'P0901', paid: false }],
})
