import type { TableAssignment } from '@shared/domain/types'
import type { Deps } from '../deps'
import { listRegistrations } from '../registration/service'
import { seatRegistered } from './rules'
import { tableAssignmentsTable } from './tables'

export const loadSeats = (
  deps: Pick<Deps, 'store'>,
  championshipId: string,
): readonly TableAssignment[] =>
  seatRegistered(
    championshipId,
    listRegistrations(deps, championshipId).map((r) => r.playerId),
    deps.store.readAll(tableAssignmentsTable),
  )

export const saveSeats = (deps: Pick<Deps, 'store'>, seats: readonly TableAssignment[]): void => {
  const rows = deps.store.readAll(tableAssignmentsTable)
  seats.forEach((seat) => {
    const same = (row: TableAssignment) =>
      row.championshipId === seat.championshipId && row.playerId === seat.playerId
    const existing = rows.find(same)
    if (existing === undefined) deps.store.append(tableAssignmentsTable, seat)
    else if (existing.tableNumber !== seat.tableNumber) {
      deps.store.update(tableAssignmentsTable, same, { tableNumber: seat.tableNumber })
    }
  })
}

export const removeSeat = (
  deps: Pick<Deps, 'store'>,
  championshipId: string,
  playerId: string,
): void => {
  deps.store.remove(
    tableAssignmentsTable,
    (row) => row.championshipId === championshipId && row.playerId === playerId,
  )
}
