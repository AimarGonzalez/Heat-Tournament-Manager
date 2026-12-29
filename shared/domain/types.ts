export type Player = {
  readonly playerId: string
  readonly email: string
  readonly name: string
  readonly alias: string
  readonly category: number | null
  readonly avatarUrl: string
  readonly createdAt: string
}

export type Admin = {
  readonly email: string
  readonly name: string
}

export type Category = {
  readonly category: number
  readonly name: string
}

export type PointsRow = {
  readonly position: number
  readonly points: number
}

export type CardType = 'upgrade' | 'sponsor'

export type Card = {
  readonly cardId: string
  readonly type: CardType
  readonly name: string
  readonly active: boolean
}

export type Season = {
  readonly seasonId: string
  readonly name: string
  readonly isCurrent: boolean
}

export type ChampionshipStatus = 'draft' | 'published' | 'in_progress' | 'closed'

export type Championship = {
  readonly championshipId: string
  readonly seasonId: string
  readonly name: string
  readonly status: ChampionshipStatus
  readonly raceCount: number
  readonly tableCount: number
  readonly startedAt: string | null
  readonly closedAt: string | null
  readonly closedBy: string | null
  readonly forcedClose: boolean
}

export type ChampionshipDate = {
  readonly eventId: string
  readonly championshipId: string
  readonly date: string
  readonly startTime: string
  readonly endTime: string
  readonly locationId: string
  readonly circuit: string
}

export type Location = {
  readonly locationId: string
  readonly name: string
  readonly address: string
  readonly mapsUrl: string
}

export type RegistrationSource = 'web' | 'manual'

export type Registration = {
  readonly championshipId: string
  readonly playerId: string
  readonly registeredAt: string
  readonly source: RegistrationSource
  readonly paid: boolean
  readonly paidAt: string | null
}

export type TableAssignment = {
  readonly championshipId: string
  readonly playerId: string
  readonly tableNumber: number | null
}

export type RaceResult = {
  readonly championshipId: string
  readonly raceNumber: number
  readonly playerId: string
  readonly tableNumber: number
  readonly position: number
  readonly updatedBy: string
  readonly updatedAt: string
}

export type PlayerCard = {
  readonly championshipId: string
  readonly raceNumber: number
  readonly playerId: string
  readonly cardId: string
  readonly updatedBy: string
  readonly updatedAt: string
}

export type ValidationKind = 'position' | 'cards'

export type Validation = {
  readonly championshipId: string
  readonly raceNumber: number
  readonly playerId: string
  readonly kind: ValidationKind
  readonly validatorId: string
  readonly validatedAt: string
}

export type ChangeLogEntry = {
  readonly timestamp: string
  readonly actorId: string
  readonly entity: string
  readonly entityKey: string
  readonly oldValue: string
  readonly newValue: string
}

export const displayName = (player: Pick<Player, 'name' | 'alias'>): string => {
  const alias = player.alias.trim()
  return alias === '' ? player.name : alias
}
