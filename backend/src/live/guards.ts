import { fail, type ApiResponse } from '@shared/api/contract'
import type { Championship } from '@shared/domain/types'
import { findChampionship } from '../competition/service'
import type { Deps } from '../deps'

export type GuardResult =
  | { readonly ok: true; readonly championship: Championship }
  | { readonly ok: false; readonly response: ApiResponse<never> }

export const requireInProgress = (
  deps: Pick<Deps, 'store'>,
  championshipId: string | null,
): GuardResult => {
  if (championshipId === null) {
    return { ok: false, response: fail('INVALID_INPUT', 'Falta el campeonato') }
  }
  const championship = findChampionship(deps, championshipId)
  if (championship === null) return { ok: false, response: fail('NOT_FOUND', 'Campeonato no encontrado') }
  return championship.status === 'in_progress'
    ? { ok: true, championship }
    : { ok: false, response: fail('CONFLICT', 'El campeonato no está en curso') }
}
