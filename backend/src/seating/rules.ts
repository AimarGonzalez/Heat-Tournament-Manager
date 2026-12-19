import type { TableAssignment } from '@shared/domain/types'

// A registered player without a row is on the bench (MES-01).
export const seatRegistered = (
  championshipId: string,
  registeredPlayerIds: readonly string[],
  rows: readonly TableAssignment[],
): readonly TableAssignment[] =>
  registeredPlayerIds.map(
    (playerId) =>
      rows.find((row) => row.championshipId === championshipId && row.playerId === playerId) ?? {
        championshipId,
        playerId,
        tableNumber: null,
      },
  )

export const tablePlayerIds = (
  seats: readonly TableAssignment[],
  tableNumber: number,
): readonly string[] =>
  seats.filter((seat) => seat.tableNumber === tableNumber).map((seat) => seat.playerId)
