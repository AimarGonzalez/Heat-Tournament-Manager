import type {
  ClosingStatus,
  LiveCards,
  LiveChampionship,
  LiveNextRace,
  PlayerCategory,
  PublicCategory,
  PublicCard,
  PublicChampionship,
} from '@shared/api/contract'
import { cardSets, currentCardSets } from '@shared/domain/cards'
import { evaluateClosing } from '@shared/domain/closing'
import { pointsForPosition } from '@shared/domain/points'
import { isRaceFinished, nextRace } from '@shared/domain/races'
import { computeStandings } from '@shared/domain/standings'
import {
  displayName,
  type Card,
  type Category,
  type Championship,
  type ChampionshipDate,
  type Player,
  type PlayerCard,
  type PointsRow,
  type RaceResult,
  type TableAssignment,
  type Validation,
} from '@shared/domain/types'
import { validationStatus } from '@shared/domain/validation'
import { toPublicPlayer } from '../privacy/projections'
import { seatRegistered } from '../seating/rules'

export type LiveInput = {
  readonly championship: Championship
  readonly publicChampionship: PublicChampionship
  readonly dates: readonly ChampionshipDate[]
  readonly allPlayers: readonly Player[]
  readonly registeredPlayers: readonly Player[]
  readonly assignments: readonly TableAssignment[]
  readonly results: readonly RaceResult[]
  readonly pointsTable: readonly PointsRow[]
  readonly today: string
  readonly cardCatalog: readonly Card[]
  readonly playerCards: readonly PlayerCard[]
  readonly validations: readonly Validation[]
  readonly categories: readonly Category[]
}

const range = (count: number): readonly number[] =>
  Array.from({ length: Math.max(0, count) }, (_, i) => i + 1)

type Standing = LiveChampionship['standings'][number]

// Registered players with no result yet rank after everyone with results, tied among themselves.
export const withUnrankedPlayers = (
  standings: readonly Standing[],
  registeredPlayers: readonly Player[],
): readonly Standing[] => {
  const ranked = new Set(standings.map((s) => s.player.playerId))
  const rank = standings.length + 1
  return [
    ...standings,
    ...registeredPlayers
      .filter((p) => !ranked.has(p.playerId))
      .map((p) => ({ player: toPublicPlayer(p), totalPoints: 0, rank })),
  ]
}

export const toPublicCategories = (categories: readonly Category[]): readonly PublicCategory[] =>
  [...categories]
    .sort((a, b) => a.category - b.category)
    .map(({ category, name }) => ({ category, name }))

export const toPlayerCategories = (players: readonly Player[]): readonly PlayerCategory[] =>
  players.map((p) => ({ playerId: p.playerId, category: p.category }))

const toPublicCard = (card: Card): PublicCard => ({
  cardId: card.cardId,
  type: card.type,
  name: card.name,
})

type DataRef = Pick<RaceResult, 'raceNumber' | 'playerId'>

const validationInfo = (
  validations: readonly Validation[],
  championshipId: string,
  data: DataRef,
  kind: Validation['kind'],
) => {
  const { validatorIds, isValidated } = validationStatus(validations, {
    championshipId,
    raceNumber: data.raceNumber,
    playerId: data.playerId,
    kind,
  })
  return { validatorIds, isValidated }
}

const positionValidation = (
  validations: readonly Validation[],
  result: RaceResult,
) => validationInfo(validations, result.championshipId, result, 'position')

export const closingStatus = (
  championship: Championship,
  seats: readonly TableAssignment[],
  results: readonly RaceResult[],
  validations: readonly Validation[],
): ClosingStatus => {
  const { missingResults, unvalidatedPositions, participantCanClose } =
    evaluateClosing({
      raceCount: championship.raceCount,
      assignments: seats,
      results,
      validations,
    })
  return {
    missingResults,
    unvalidatedPositions,
    participantCanClose:
      participantCanClose &&
      championship.raceCount >= 1 &&
      seats.some((seat) => seat.tableNumber !== null),
  }
}

const byRaceTablePosition = (a: RaceResult, b: RaceResult): number =>
  a.raceNumber - b.raceNumber ||
  a.tableNumber - b.tableNumber ||
  a.position - b.position

export const buildLiveChampionship = (input: LiveInput): LiveChampionship => {
  const {
    championship,
    publicChampionship,
    allPlayers,
    registeredPlayers,
    results,
    pointsTable,
    validations,
  } = input
  const seats = seatRegistered(
    championship.championshipId,
    registeredPlayers.map((p) => p.playerId),
    input.assignments,
  )
  const playerOf = (playerId: string) =>
    allPlayers.find((p) => p.playerId === playerId)
  const seatedAt = (tableNumber: number | null) =>
    registeredPlayers
      .filter(
        (p) =>
          seats.find((s) => s.playerId === p.playerId)?.tableNumber ===
          tableNumber,
      )
      .map(toPublicPlayer)
  const upcoming = nextRace(
    championship,
    seats,
    results,
    input.dates,
    input.today,
  )
  const next: LiveNextRace | null =
    upcoming === null
      ? null
      : {
          raceNumber: upcoming.raceNumber,
          date:
            publicChampionship.dates.find(
              (d) => d.eventId === upcoming.date?.eventId,
            ) ?? null,
        }

  return {
    ...publicChampionship,
    raceCount: championship.raceCount,
    tableCount: championship.tableCount,
    tables: range(championship.tableCount).map((tableNumber) => ({
      tableNumber,
      players: seatedAt(tableNumber),
    })),
    bench: seatedAt(null),
    races: range(championship.raceCount).map((raceNumber) => ({
      raceNumber,
      finished: isRaceFinished(raceNumber, seats, results),
    })),
    results: [...results].sort(byRaceTablePosition).map((result) => {
      const author = playerOf(result.updatedBy)
      return {
        raceNumber: result.raceNumber,
        playerId: result.playerId,
        tableNumber: result.tableNumber,
        position: result.position,
        points: pointsForPosition(result.position, pointsTable),
        updatedBy:
          author === undefined ? result.updatedBy : displayName(author),
        updatedById: result.updatedBy,
        updatedAt: result.updatedAt,
        ...positionValidation(validations, result),
      }
    }),
    standings: withUnrankedPlayers(
      computeStandings(results, pointsTable).flatMap((standing) => {
        const player = playerOf(standing.playerId)
        return player === undefined
          ? []
          : [
              {
                player: toPublicPlayer(player),
                totalPoints: standing.totalPoints,
                rank: standing.rank,
              },
            ]
      }),
      registeredPlayers,
    ),
    nextRace: next,
    cardCatalog: input.cardCatalog.filter((c) => c.active).map(toPublicCard),
    cards: cardSets(input.playerCards).map((set) => {
      const rows = input.playerCards.filter(
        (row) => row.raceNumber === set.raceNumber && row.playerId === set.playerId,
      )
      const author = rows[0] === undefined ? undefined : playerOf(rows[0].updatedBy)
      const cards: LiveCards = {
        raceNumber: set.raceNumber,
        playerId: set.playerId,
        tableNumber:
          results.find(
            (r) => r.raceNumber === set.raceNumber && r.playerId === set.playerId,
          )?.tableNumber ?? seats.find((s) => s.playerId === set.playerId)?.tableNumber ?? null,
        cardIds: set.cardIds,
        updatedBy:
          author === undefined ? (rows[0]?.updatedBy ?? '') : displayName(author),
        updatedById: rows[0]?.updatedBy ?? '',
        updatedAt: rows[0]?.updatedAt ?? '',
        ...validationInfo(validations, championship.championshipId, set, 'cards'),
      }
      return cards
    }),
    currentCards: currentCardSets(input.playerCards).map((set) => ({
      playerId: set.playerId,
      cardIds: set.cardIds,
    })),
    closing: closingStatus(championship, seats, results, validations),
    categories: toPublicCategories(input.categories),
    playerCategories: toPlayerCategories(registeredPlayers),
  }
}
