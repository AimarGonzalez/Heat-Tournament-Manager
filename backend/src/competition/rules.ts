import type { Result } from '@shared/domain/tables'
import type { Championship } from '@shared/domain/types'

export const inProgressChampionship = (
  championships: readonly Championship[],
): Championship | null => championships.find((c) => c.status === 'in_progress') ?? null

export const canStart = (
  championship: Championship,
  all: readonly Championship[],
): Result<true, string> => {
  if (championship.status !== 'published') {
    return { ok: false, error: 'Only a published championship can be started' }
  }
  return inProgressChampionship(all) === null
    ? { ok: true, value: true }
    : { ok: false, error: 'Another championship is already in progress' }
}

export const startedChampionship = (
  championship: Championship,
  raceCount: number,
  startedAt: string,
): Championship => ({ ...championship, status: 'in_progress', raceCount, startedAt })
