import type { LiveChampionship, LiveTable } from '@shared/api/contract'
import { canValidate } from '@shared/domain/validation'

export type ValidationSubject = {
  readonly playerId: string
  readonly tableNumber: number | null
  readonly enteredById: string
  readonly validatorIds: readonly string[]
}

const tableOfPlayer = (live: LiveChampionship, playerId: string): LiveTable | null =>
  live.tables.find((table) => table.players.some((player) => player.playerId === playerId)) ?? null

export const canOfferValidation = (
  live: LiveChampionship,
  viewerId: string,
  subject: ValidationSubject,
): boolean =>
  canValidate({
    validatorId: viewerId,
    validatorTableNumber: tableOfPlayer(live, viewerId)?.tableNumber ?? null,
    subject: { playerId: subject.playerId, tableNumber: subject.tableNumber, enteredBy: subject.enteredById },
    existing: subject.validatorIds.map((validatorId) => ({ validatorId })),
  }).allowed
