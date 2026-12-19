import type { Championship } from '@shared/domain/types'

// Closed championships of a season (or of every season), newest first.
export const closedChampionships = (
  championships: readonly Championship[],
  seasonId: string | null,
): readonly Championship[] =>
  championships
    .filter((c) => c.status === 'closed' && (seasonId === null || c.seasonId === seasonId))
    .sort(
      (a, b) =>
        (b.closedAt ?? '').localeCompare(a.closedAt ?? '') ||
        b.championshipId.localeCompare(a.championshipId),
    )
