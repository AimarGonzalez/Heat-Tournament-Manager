import type { ClosingStatus } from '@shared/api/contract'
import type { Result } from '@shared/domain/tables'

export type CloseDecision = { readonly forced: boolean }

export type CloseError = {
  readonly code: 'FORBIDDEN' | 'CONFLICT'
  readonly message: string
}

const detail = (closing: ClosingStatus): string => {
  const parts = [
    closing.missingResults.length > 0 ? `resultados pendientes: ${closing.missingResults.length}` : null,
    closing.unvalidatedPositions.length > 0
      ? `posiciones sin 2 validaciones: ${closing.unvalidatedPositions.length}`
      : null,
  ].filter((part): part is string => part !== null)
  return parts.length === 0 ? 'no se ha jugado ninguna carrera en mesa' : parts.join(', ')
}

export const decideClose = (input: {
  readonly isAdmin: boolean
  readonly force: boolean
  readonly closing: ClosingStatus
}): Result<CloseDecision, CloseError> => {
  const { isAdmin, force, closing } = input
  if (closing.participantCanClose) return { ok: true, value: { forced: false } }
  if (!isAdmin) {
    return {
      ok: false,
      error: { code: 'FORBIDDEN', message: `Ahora solo un administrador puede cerrarlo: ${detail(closing)}` },
    }
  }
  return force
    ? { ok: true, value: { forced: true } }
    : { ok: false, error: { code: 'CONFLICT', message: `No se puede cerrar sin forzar: ${detail(closing)}` } }
}
