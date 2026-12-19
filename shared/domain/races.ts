import type { Championship, ChampionshipDate, RaceResult, TableAssignment } from './types'

export type NextRace = {
  readonly raceNumber: number
  readonly date: ChampionshipDate | null
}

export const isRaceFinished = (
  raceNumber: number,
  assignments: readonly TableAssignment[],
  results: readonly RaceResult[],
): boolean => {
  const seated = assignments.filter((assignment) => assignment.tableNumber !== null)
  if (seated.length === 0) return false
  const withPosition = new Set(
    results.filter((result) => result.raceNumber === raceNumber).map((result) => result.playerId),
  )
  return seated.every((assignment) => withPosition.has(assignment.playerId))
}

const firstDateFrom = (dates: readonly ChampionshipDate[], today: string): ChampionshipDate | null =>
  [...dates.filter((d) => d.date >= today)].sort((a, b) => a.date.localeCompare(b.date))[0] ?? null

export const nextRace = (
  championship: Championship,
  assignments: readonly TableAssignment[],
  results: readonly RaceResult[],
  dates: readonly ChampionshipDate[],
  today: string,
): NextRace | null => {
  const raceNumbers = Array.from({ length: Math.max(0, championship.raceCount) }, (_, i) => i + 1)
  const raceNumber = raceNumbers.find((n) => !isRaceFinished(n, assignments, results))
  if (raceNumber === undefined) return null
  const own = dates.filter((d) => d.championshipId === championship.championshipId)
  return { raceNumber, date: firstDateFrom(own, today) }
}
