import { fail, ok, type GetHomeResponse } from '@shared/api/contract'
import { MAX_RACE_COUNT, MIN_RACE_COUNT } from '@shared/domain/championships'
import { logChange } from '../audit/service'
import { cached, PUBLIC_CACHE_TTL_SECONDS } from '../cache/cache'
import type { Deps } from '../deps'
import { asSession, readString, type Handler } from '../http/handler'
import { readBoolean, readInteger } from '../http/input'
import { actorIdOf, listPlayers } from '../identity/service'
import { requireInProgress } from '../live/guards'
import { closingStatus } from '../live/projection'
import { liveResponse } from '../live/response'
import { loadFinished, loadLive } from '../live/service'
import { toPublicPlayer } from '../privacy/projections'
import { registeredPlayers } from '../registration/service'
import { listResults } from '../results/service'
import { loadSeats } from '../seating/service'
import { listValidations } from '../validation/service'
import { decideClose } from './closing'
import { startChampionshipRows } from './lifecycle'
import { HOME_CACHE_KEY, invalidateHome } from './homeCache'
import { canStart } from './rules'
import {
  findChampionship,
  findLiveChampionship,
  lastClosedChampionship,
  updateChampionship,
  getHomeChampionship,
  listChampionships,
  toPublicChampionship,
} from './service'

const buildHome = (deps: Deps): GetHomeResponse => {
  const championship = getHomeChampionship(deps)
  const liveChampionship = findLiveChampionship(deps)
  const live =
    liveChampionship === null ? null : loadLive(deps, liveChampionship)
  const lastClosed = live === null ? lastClosedChampionship(deps) : null
  const lastFinished =
    lastClosed === null ? null : loadFinished(deps, lastClosed)
  return championship === null
    ? { championship: null, registeredPlayers: [], live, lastFinished }
    : {
        championship: toPublicChampionship(deps, championship),
        registeredPlayers: registeredPlayers(
          deps,
          championship.championshipId,
          listPlayers(deps),
        ).map(toPublicPlayer),
        live,
        lastFinished,
      }
}

export const getHome: Handler<'getHome'> = (deps) =>
  ok(
    cached(deps.cache, HOME_CACHE_KEY, PUBLIC_CACHE_TTL_SECONDS, () =>
      buildHome(deps),
    ),
  )

export const startChampionship = asSession<'startChampionship'>(
  (deps, caller, payload) => {
    const championshipId = readString(payload, 'championshipId')
    const raceCount = readInteger(payload, 'raceCount')
    if (championshipId === null)
      return fail('INVALID_INPUT', 'Falta el campeonato')
    if (raceCount === null || raceCount < MIN_RACE_COUNT || raceCount > MAX_RACE_COUNT) {
      return fail('INVALID_INPUT', `El número de carreras debe estar entre ${MIN_RACE_COUNT} y ${MAX_RACE_COUNT}`)
    }
    const championship = findChampionship(deps, championshipId)
    if (championship === null)
      return fail('NOT_FOUND', 'Campeonato no encontrado')
    const started = deps.store.withLock(() => {
      const allowed = canStart(championship, listChampionships(deps))
      if (allowed.ok) {
        startChampionshipRows(deps, championship, raceCount)
        logChange(
          deps,
          actorIdOf(deps, caller),
          'Championship',
          championshipId,
          championship.status,
          JSON.stringify({ status: 'in_progress', raceCount }),
        )
      }
      return allowed
    })
    if (!started.ok) return fail('CONFLICT', started.error)
    invalidateHome(deps)
    return liveResponse(deps, championshipId)
  },
)

export const closeChampionship = asSession<'closeChampionship'>(
  (deps, caller, payload) => {
    const force = readBoolean(payload, 'force')
    if (force === null) return fail('INVALID_INPUT', 'Falta indicar si se fuerza el cierre')
    const guard = requireInProgress(deps, readString(payload, 'championshipId'))
    if (!guard.ok) return guard.response
    const { championshipId } = guard.championship
    const actorId = actorIdOf(deps, caller)
    const closed = deps.store.withLock(() => {
      const current = findChampionship(deps, championshipId)
      if (current === null || current.status !== 'in_progress') {
        return {
          ok: false as const,
          error: {
            code: 'CONFLICT' as const,
            message: 'El campeonato no está en curso',
          },
        }
      }
      const closing = closingStatus(
        guard.championship,
        loadSeats(deps, championshipId),
        listResults(deps, championshipId),
        listValidations(deps, championshipId),
      )
      const decision = decideClose({ isAdmin: caller.isAdmin, force, closing })
      if (decision.ok) {
        updateChampionship(deps, championshipId, {
          status: 'closed',
          closedAt: deps.clock().toISOString(),
          closedBy: actorId,
          forcedClose: decision.value.forced,
        })
        logChange(
          deps,
          actorId,
          'Championship',
          championshipId,
          'in_progress',
          JSON.stringify({ status: 'closed', forcedClose: decision.value.forced }),
        )
      }
      return decision
    })
    if (!closed.ok) return fail(closed.error.code, closed.error.message)
    invalidateHome(deps)
    const finished = findChampionship(deps, championshipId)
    return finished === null
      ? fail('NOT_FOUND', 'Campeonato no encontrado')
      : ok({ finished: loadFinished(deps, finished) })
  },
)
