import type { Championship } from '@shared/domain/types'
import type { Deps } from '../deps'
import { loadSeats, saveSeats } from '../seating/service'
import { startedChampionship } from './rules'
import { updateChampionship } from './service'

export const startChampionshipRows = (
  deps: Pick<Deps, 'store' | 'clock'>,
  championship: Championship,
  raceCount: number,
): void => {
  const started = startedChampionship(championship, raceCount, deps.clock().toISOString())
  updateChampionship(deps, championship.championshipId, {
    status: started.status,
    raceCount: started.raceCount,
    startedAt: started.startedAt,
  })
  saveSeats(deps, loadSeats(deps, championship.championshipId))
}
