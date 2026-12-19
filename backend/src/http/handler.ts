import type { ActionName, ApiActions, ApiResponse } from '@shared/api/contract'
import { fail } from '@shared/api/contract'
import type { Deps } from '../deps'
import type { Caller } from '../identity/service'

export type Handler<A extends ActionName> = (
  deps: Deps,
  caller: Caller | null,
  payload: unknown,
) => ApiResponse<ApiActions[A]['response']>

export type SessionHandler<A extends ActionName> = (
  deps: Deps,
  caller: Caller,
  payload: unknown,
) => ApiResponse<ApiActions[A]['response']>

export const asSession =
  <A extends ActionName>(handler: SessionHandler<A>): Handler<A> =>
  (deps, caller, payload) =>
    caller === null ? fail('UNAUTHENTICATED', 'Debes iniciar sesión') : handler(deps, caller, payload)

export const readString = (payload: unknown, key: string): string | null => {
  if (typeof payload !== 'object' || payload === null) return null
  const value = (payload as Record<string, unknown>)[key]
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null
}
