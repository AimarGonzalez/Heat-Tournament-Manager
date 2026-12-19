import { fail, ok, type ApiResponse, type LiveResponse } from '@shared/api/contract'
import { findChampionship } from '../competition/service'
import type { Deps } from '../deps'
import { loadLive } from './service'

export const liveResponse = (
  deps: Pick<Deps, 'store' | 'clock' | 'formatDate'>,
  championshipId: string,
): ApiResponse<LiveResponse> => {
  const championship = findChampionship(deps, championshipId)
  return championship === null
    ? fail('NOT_FOUND', 'Championship not found')
    : ok({ live: loadLive(deps, championship) })
}
