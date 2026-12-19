import type { PointsRow } from './types'

export const pointsForPosition = (position: number, table: readonly PointsRow[]): number =>
  table.find((row) => row.position === position)?.points ?? 0
