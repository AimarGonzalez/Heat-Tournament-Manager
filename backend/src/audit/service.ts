import type { ChangeLogEntry } from '@shared/domain/types'
import type { Deps } from '../deps'
import { changeLogTable } from './tables'

export const logChanges = (deps: Pick<Deps, 'store'>, entries: readonly ChangeLogEntry[]): void =>
  entries.forEach((entry) => deps.store.append(changeLogTable, entry))

export const logChange = (
  deps: Pick<Deps, 'store' | 'clock'>,
  actorId: string,
  entity: string,
  entityKey: string,
  oldValue: string,
  newValue: string,
): void =>
  logChanges(deps, [{ timestamp: deps.clock().toISOString(), actorId, entity, entityKey, oldValue, newValue }])
