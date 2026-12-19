import {
  ACTION_ACCESS,
  ACTION_NAMES,
  fail,
  ok,
  type ActionName,
  type ApiResponse,
} from '@shared/api/contract'
import { adminRegister, getAdminOverview, removeRegistration, setPaid } from '../administration/actions'
import { closeChampionship, getHome, startChampionship } from '../competition/actions'
import { saveRaceCards } from '../cards/actions'
import { generateDebugChampionship } from '../debug/actions'
import type { Deps } from '../deps'
import { getChampionship, getHistory } from '../history/actions'
import { getSession, removeAvatar, setPlayerCategory, updateProfile, uploadAvatar } from '../identity/actions'
import { resolveCaller, type Caller } from '../identity/service'
import { getMyRegistration, register } from '../registration/actions'
import { saveRaceResults } from '../results/actions'
import { getTrophyRoom } from '../trophies/actions'
import { validate } from '../validation/actions'
import { assignTables, emptyTables, movePlayer, setTableCount } from '../seating/actions'
import type { RequestHandler, RouteRequest } from './body'
import type { Handler } from './handler'

type Handlers = { readonly [A in ActionName]: Handler<A> }

export const handlers: Handlers = {
  ping: () => ok({ status: 'ok' }),
  getHome,
  getSession,
  updateProfile,
  uploadAvatar,
  removeAvatar,
  register,
  getMyRegistration,
  startChampionship,
  setTableCount,
  assignTables,
  emptyTables,
  movePlayer,
  setPlayerCategory,
  saveRaceResults,
  generateDebugChampionship,
  saveRaceCards,
  validate,
  closeChampionship,
  getTrophyRoom,
  getHistory,
  getChampionship,
  getAdminOverview,
  setPaid,
  adminRegister,
  removeRegistration,
}

const isActionName = (action: string): action is ActionName =>
  (ACTION_NAMES as readonly string[]).includes(action)

const authenticate = (
  deps: Deps,
  idToken: string | undefined,
): { readonly caller: Caller | null } => {
  const identity = idToken === undefined ? null : deps.tokenVerifier(idToken)
  return { caller: identity === null ? null : resolveCaller(deps, identity) }
}

const adminOnlyEnvironment = (deps: Deps): boolean =>
  deps.config.environment === 'test' && deps.config.openTestEnvironment !== true

const requiresIdentity = (deps: Deps, action: ActionName): boolean =>
  ACTION_ACCESS[action] !== 'public' || (adminOnlyEnvironment(deps) && action !== 'ping')

const route = (deps: Deps, request: RouteRequest): ApiResponse<unknown> => {
  const { action } = request
  if (!isActionName(action)) return fail('NOT_FOUND', `Acción desconocida: ${action}`)
  const idToken = request.method === 'POST' ? request.idToken : undefined
  const { caller } = authenticate(deps, idToken)
  if (requiresIdentity(deps, action)) {
    if (caller === null) return fail('UNAUTHENTICATED', 'Debes iniciar sesión')
    if (adminOnlyEnvironment(deps) && !caller.isAdmin) {
      return fail('FORBIDDEN', 'Solo los administradores pueden usar el entorno de pruebas')
    }
  }
  if (ACTION_ACCESS[action] === 'admin' && caller?.isAdmin !== true) {
    return fail('FORBIDDEN', 'No tienes permiso')
  }
  return handlers[action](deps, caller, request.payload)
}

export const createRequestHandler =
  (deps: Deps): RequestHandler =>
  (request) => {
    try {
      return route(deps, request)
    } catch (error) {
      deps.logError(error)
      return fail('INTERNAL', 'Error interno')
    }
  }
