import type { LiveChampionship } from '@shared/api/contract'
import type { Championship } from '@shared/domain/types'
import { listPoints } from '../config/service'
import { toPublicChampionship } from '../competition/service'
import { today, type Deps } from '../deps'
import { listPlayers } from '../identity/service'
import { registeredPlayers } from '../registration/service'
import { listResults } from '../results/service'
import { loadSeats } from '../seating/service'
import { championshipDatesTable } from '../competition/tables'
import { buildLiveChampionship } from './projection'

export const loadLive = (
  deps: Pick<Deps, 'store' | 'clock' | 'formatDate'>,
  championship: Championship,
): LiveChampionship => {
  const { championshipId } = championship
  const players = listPlayers(deps)
  return buildLiveChampionship({
    championship,
    publicChampionship: toPublicChampionship(deps, championship),
    dates: deps.store.readAll(championshipDatesTable).filter((d) => d.championshipId === championshipId),
    allPlayers: players,
    registeredPlayers: registeredPlayers(deps, championshipId, players),
    assignments: loadSeats(deps, championshipId),
    results: listResults(deps, championshipId),
    pointsTable: listPoints(deps),
    today: today(deps),
  })
}
