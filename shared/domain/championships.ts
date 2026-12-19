import type { Championship, ChampionshipDate } from './types'

export const MIN_RACE_COUNT = 1
export const MAX_RACE_COUNT = 20

const earliestUpcomingDate = (
  dates: readonly ChampionshipDate[],
  championshipId: string,
  today: string,
): string | null => {
  const upcoming = dates
    .filter((d) => d.championshipId === championshipId && d.date >= today)
    .map((d) => d.date)
    .sort()
  return upcoming[0] ?? null
}

export const selectHomeChampionship = (
  championships: readonly Championship[],
  dates: readonly ChampionshipDate[],
  today: string,
): Championship | null => {
  const candidates = championships
    .filter((c) => c.status === 'published')
    .flatMap((championship) => {
      const next = earliestUpcomingDate(dates, championship.championshipId, today)
      return next === null ? [] : [{ championship, next }]
    })
    .sort(
      (a, b) =>
        a.next.localeCompare(b.next) ||
        a.championship.championshipId.localeCompare(b.championship.championshipId),
    )
  return candidates[0]?.championship ?? null
}
