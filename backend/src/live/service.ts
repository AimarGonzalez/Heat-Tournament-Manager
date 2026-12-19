import type { FinishedChampionship, LiveChampionship } from '@shared/api/contract'
import type { Championship } from '@shared/domain/types'
import { listCatalog, listPlayerCards } from '../cards/service'
import { listCategories, listPoints } from '../config/service'
import { toPublicChampionship } from '../competition/service'
import { today, type Deps } from '../deps'
import { listPlayers } from '../identity/service'
import { registeredPlayers } from '../registration/service'
import { listResults } from '../results/service'
import { loadSeats } from '../seating/service'
import { listValidations } from '../validation/service'
import { championshipDatesTable } from '../competition/tables'
import { buildFinishedChampionship } from './finished'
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
    cardCatalog: listCatalog(deps),
    playerCards: listPlayerCards(deps, championshipId),
    validations: listValidations(deps, championshipId),
    categories: listCategories(deps),
  })
}

export const loadFinished = (
  deps: Pick<Deps, 'store'>,
  championship: Championship,
): FinishedChampionship => {
  const { championshipId } = championship
  const players = listPlayers(deps)
  return buildFinishedChampionship({
    championship,
    publicChampionship: toPublicChampionship(deps, championship),
    allPlayers: players,
    registeredPlayers: registeredPlayers(deps, championshipId, players),
    results: listResults(deps, championshipId),
    pointsTable: listPoints(deps),
  })
}
