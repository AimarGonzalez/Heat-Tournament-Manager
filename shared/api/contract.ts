import type { ChampionshipStatus } from '../domain/types'

export type ErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'INVALID_INPUT'
  | 'CONFLICT'
  | 'INTERNAL'

export type ApiError = {
  readonly code: ErrorCode
  readonly message: string
}

export type ApiResponse<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: ApiError }

export type PublicPlayer = {
  readonly playerId: string
  readonly name: string
  readonly alias: string
  readonly displayName: string
  readonly avatarUrl: string
}

export type PrivatePlayer = PublicPlayer & {
  readonly email: string
  readonly category: number | null
}

export type PublicLocation = {
  readonly locationId: string
  readonly name: string
  readonly address: string
  readonly mapsUrl: string
}

export type PublicChampionshipDate = {
  readonly eventId: string
  readonly date: string
  readonly startTime: string
  readonly endTime: string
  readonly circuit: string
  readonly location: PublicLocation | null
}

export type PublicChampionship = {
  readonly championshipId: string
  readonly seasonId: string
  readonly name: string
  readonly status: ChampionshipStatus
  readonly dates: readonly PublicChampionshipDate[]
}

export type Environment = 'production' | 'test'

export type PingRequest = Record<string, never>
export type PingResponse = { readonly status: 'ok' }

export type GetHomeRequest = Record<string, never>
export type LiveTable = {
  readonly tableNumber: number
  readonly players: readonly PublicPlayer[]
}

export type LiveRace = {
  readonly raceNumber: number
  readonly finished: boolean
}

export type LiveResult = {
  readonly raceNumber: number
  readonly playerId: string
  readonly tableNumber: number
  readonly position: number
  readonly points: number
  readonly updatedBy: string
  readonly updatedById: string
  readonly updatedAt: string
  readonly validatorIds: readonly string[]
  readonly isValidated: boolean
}

export type PublicCard = {
  readonly cardId: string
  readonly type: 'upgrade' | 'sponsor'
  readonly name: string
}

export type LiveCards = {
  readonly raceNumber: number
  readonly playerId: string
  readonly tableNumber: number | null
  readonly cardIds: readonly string[]
  readonly updatedBy: string
  readonly updatedById: string
  readonly updatedAt: string
  readonly validatorIds: readonly string[]
  readonly isValidated: boolean
}

export type PlayerRace = {
  readonly raceNumber: number
  readonly playerId: string
}

export type ClosingStatus = {
  readonly missingResults: readonly PlayerRace[]
  readonly unvalidatedPositions: readonly PlayerRace[]
  readonly participantCanClose: boolean
}

export type CurrentCards = {
  readonly playerId: string
  readonly cardIds: readonly string[]
}

export type LiveStanding = {
  readonly player: PublicPlayer
  readonly totalPoints: number
  readonly rank: number
}

export type LiveNextRace = {
  readonly raceNumber: number
  readonly date: PublicChampionshipDate | null
}

export type LiveChampionship = PublicChampionship & {
  readonly raceCount: number
  readonly tableCount: number
  readonly tables: readonly LiveTable[]
  readonly bench: readonly PublicPlayer[]
  readonly races: readonly LiveRace[]
  readonly results: readonly LiveResult[]
  readonly standings: readonly LiveStanding[]
  readonly nextRace: LiveNextRace | null
  readonly cardCatalog: readonly PublicCard[]
  readonly cards: readonly LiveCards[]
  readonly currentCards: readonly CurrentCards[]
  readonly closing: ClosingStatus
  readonly categories: readonly PublicCategory[]
  readonly playerCategories: readonly PlayerCategory[]
}

export type PublicCategory = {
  readonly category: number
  readonly name: string
}

export type PlayerCategory = {
  readonly playerId: string
  readonly category: number | null
}

export type Podium = {
  readonly gold: readonly PublicPlayer[]
  readonly silver: readonly PublicPlayer[]
  readonly bronze: readonly PublicPlayer[]
}

export type FinishedChampionship = PublicChampionship & {
  readonly closedAt: string | null
  readonly forcedClose: boolean
  readonly standings: readonly LiveStanding[]
  readonly podium: Podium
}

export type GetHomeResponse = {
  readonly championship: PublicChampionship | null
  readonly registeredPlayers: readonly PublicPlayer[]
  readonly live: LiveChampionship | null
  readonly lastFinished: FinishedChampionship | null
}

export type GetSessionRequest = Record<string, never>
export type GetSessionResponse = {
  readonly player: PrivatePlayer
  readonly isAdmin: boolean
  readonly environment: Environment
}

export type UpdateProfileRequest = { readonly alias: string }
export type UpdateProfileResponse = { readonly player: PrivatePlayer }

export type AvatarMimeType = 'image/jpeg' | 'image/png' | 'image/webp'
export type UploadAvatarRequest = {
  readonly mimeType: AvatarMimeType
  readonly dataBase64: string
}
export type UploadAvatarResponse = { readonly player: PrivatePlayer }
export type RemoveAvatarRequest = Record<string, never>
export type RemoveAvatarResponse = { readonly player: PrivatePlayer }

export type RegisterRequest = { readonly championshipId: string }
export type RegisterResponse = {
  readonly registeredCount: number
  readonly alreadyRegistered: boolean
}

export type GetMyRegistrationRequest = { readonly championshipId: string }
export type GetMyRegistrationResponse = {
  readonly registered: boolean
  readonly paid: boolean | null
}

export type LiveResponse = { readonly live: LiveChampionship }

export type StartChampionshipRequest = {
  readonly championshipId: string
  readonly raceCount: number
}

export type SetTableCountRequest = {
  readonly championshipId: string
  readonly tableCount: number
}

export type AssignTablesMode = 'category' | 'random'

export type AssignTablesRequest = {
  readonly championshipId: string
  readonly mode: AssignTablesMode
}

export type EmptyTablesRequest = { readonly championshipId: string }

export type MovePlayerRequest = {
  readonly championshipId: string
  readonly playerId: string
  readonly tableNumber: number | null
}

export type SetPlayerCategoryRequest = {
  readonly playerId: string
  readonly category: number | null
}
export type SetPlayerCategoryResponse = { readonly player: PrivatePlayer }

export type PositionEntry = {
  readonly playerId: string
  readonly position: number
}

export type SaveRaceResultsRequest = {
  readonly championshipId: string
  readonly raceNumber: number
  readonly tableNumber: number
  readonly positions: readonly PositionEntry[]
}

export type GenerateDebugChampionshipRequest = {
  readonly playerCount: number
  readonly fillResults: boolean
}
export type GenerateDebugChampionshipResponse = { readonly championshipId: string }

export type SaveRaceCardsRequest = {
  readonly championshipId: string
  readonly raceNumber: number
  readonly playerId: string
  readonly cardIds: readonly string[]
}

export type ValidateRequest = {
  readonly championshipId: string
  readonly raceNumber: number
  readonly playerId: string
  readonly kind: 'position' | 'cards'
}

export type CloseChampionshipRequest = {
  readonly championshipId: string
  readonly force: boolean
}
export type CloseChampionshipResponse = { readonly finished: FinishedChampionship }

export type TrophyRoomEntry = {
  readonly player: PublicPlayer
  readonly gold: number
  readonly silver: number
  readonly bronze: number
  readonly seasonPoints: number
}

export type PublicSeason = {
  readonly seasonId: string
  readonly name: string
  readonly isCurrent: boolean
}

export type GetTrophyRoomRequest = { readonly seasonId?: string }
export type GetTrophyRoomResponse = {
  readonly season: PublicSeason | null
  readonly seasons: readonly PublicSeason[]
  readonly entries: readonly TrophyRoomEntry[]
}

export type HistoryEntry = {
  readonly championshipId: string
  readonly seasonId: string
  readonly name: string
  readonly closedAt: string | null
  readonly podium: Podium
}

export type GetHistoryRequest = { readonly seasonId?: string }
export type GetHistoryResponse = { readonly championships: readonly HistoryEntry[] }

export type GetChampionshipRequest = { readonly championshipId: string }
export type GetChampionshipResponse = {
  readonly finished: FinishedChampionship
  readonly detail: LiveChampionship
}

export type AdminRegistration = {
  readonly championshipId: string
  readonly playerId: string
  readonly registeredAt: string
  readonly source: 'web' | 'manual'
  readonly paid: boolean
  readonly paidAt: string | null
}

export type GetAdminOverviewRequest = { readonly championshipId: string }
export type GetAdminOverviewResponse = {
  readonly players: readonly PrivatePlayer[]
  readonly registrations: readonly AdminRegistration[]
}

export type RegistrationKey = {
  readonly championshipId: string
  readonly playerId: string
}

export type SetPaidRequest = RegistrationKey & { readonly paid: boolean }
export type AdminRegistrationResponse = { readonly registration: AdminRegistration }
export type AdminRegisterRequest = RegistrationKey
export type RemoveRegistrationRequest = RegistrationKey
export type RemoveRegistrationResponse = { readonly removed: boolean }

export type ApiActions = {
  readonly ping: { readonly request: PingRequest; readonly response: PingResponse }
  readonly getHome: { readonly request: GetHomeRequest; readonly response: GetHomeResponse }
  readonly getSession: {
    readonly request: GetSessionRequest
    readonly response: GetSessionResponse
  }
  readonly updateProfile: {
    readonly request: UpdateProfileRequest
    readonly response: UpdateProfileResponse
  }
  readonly uploadAvatar: {
    readonly request: UploadAvatarRequest
    readonly response: UploadAvatarResponse
  }
  readonly removeAvatar: {
    readonly request: RemoveAvatarRequest
    readonly response: RemoveAvatarResponse
  }
  readonly register: { readonly request: RegisterRequest; readonly response: RegisterResponse }
  readonly getMyRegistration: {
    readonly request: GetMyRegistrationRequest
    readonly response: GetMyRegistrationResponse
  }
  readonly startChampionship: {
    readonly request: StartChampionshipRequest
    readonly response: LiveResponse
  }
  readonly setTableCount: { readonly request: SetTableCountRequest; readonly response: LiveResponse }
  readonly assignTables: { readonly request: AssignTablesRequest; readonly response: LiveResponse }
  readonly emptyTables: { readonly request: EmptyTablesRequest; readonly response: LiveResponse }
  readonly movePlayer: { readonly request: MovePlayerRequest; readonly response: LiveResponse }
  readonly setPlayerCategory: {
    readonly request: SetPlayerCategoryRequest
    readonly response: SetPlayerCategoryResponse
  }
  readonly saveRaceResults: {
    readonly request: SaveRaceResultsRequest
    readonly response: LiveResponse
  }
  readonly generateDebugChampionship: {
    readonly request: GenerateDebugChampionshipRequest
    readonly response: GenerateDebugChampionshipResponse
  }
  readonly saveRaceCards: { readonly request: SaveRaceCardsRequest; readonly response: LiveResponse }
  readonly validate: { readonly request: ValidateRequest; readonly response: LiveResponse }
  readonly closeChampionship: {
    readonly request: CloseChampionshipRequest
    readonly response: CloseChampionshipResponse
  }
  readonly getTrophyRoom: {
    readonly request: GetTrophyRoomRequest
    readonly response: GetTrophyRoomResponse
  }
  readonly getHistory: { readonly request: GetHistoryRequest; readonly response: GetHistoryResponse }
  readonly getChampionship: {
    readonly request: GetChampionshipRequest
    readonly response: GetChampionshipResponse
  }
  readonly getAdminOverview: {
    readonly request: GetAdminOverviewRequest
    readonly response: GetAdminOverviewResponse
  }
  readonly setPaid: { readonly request: SetPaidRequest; readonly response: AdminRegistrationResponse }
  readonly adminRegister: {
    readonly request: AdminRegisterRequest
    readonly response: AdminRegistrationResponse
  }
  readonly removeRegistration: {
    readonly request: RemoveRegistrationRequest
    readonly response: RemoveRegistrationResponse
  }
}

export type ActionName = keyof ApiActions

export const ACTION_NAMES: readonly ActionName[] = [
  'ping',
  'getHome',
  'getSession',
  'updateProfile',
  'uploadAvatar',
  'removeAvatar',
  'register',
  'getMyRegistration',
  'startChampionship',
  'setTableCount',
  'assignTables',
  'emptyTables',
  'movePlayer',
  'setPlayerCategory',
  'saveRaceResults',
  'generateDebugChampionship',
  'saveRaceCards',
  'validate',
  'closeChampionship',
  'getTrophyRoom',
  'getHistory',
  'getChampionship',
  'getAdminOverview',
  'setPaid',
  'adminRegister',
  'removeRegistration',
]

export type ActionAccess = 'public' | 'session' | 'admin'

export const ACTION_ACCESS: Readonly<Record<ActionName, ActionAccess>> = {
  ping: 'public',
  getHome: 'public',
  getSession: 'session',
  updateProfile: 'session',
  uploadAvatar: 'session',
  removeAvatar: 'session',
  register: 'session',
  getMyRegistration: 'session',
  startChampionship: 'admin',
  setTableCount: 'admin',
  assignTables: 'admin',
  emptyTables: 'admin',
  movePlayer: 'admin',
  setPlayerCategory: 'admin',
  saveRaceResults: 'session',
  generateDebugChampionship: 'admin',
  saveRaceCards: 'session',
  validate: 'session',
  closeChampionship: 'session',
  getTrophyRoom: 'public',
  getHistory: 'public',
  getChampionship: 'public',
  getAdminOverview: 'admin',
  setPaid: 'admin',
  adminRegister: 'admin',
  removeRegistration: 'admin',
}

export type PostBody = {
  readonly action: string
  readonly idToken?: string
  readonly payload?: unknown
}

export const ok = <T>(data: T): ApiResponse<T> => ({ ok: true, data })

export const fail = (code: ErrorCode, message: string): ApiResponse<never> => ({
  ok: false,
  error: { code, message },
})
