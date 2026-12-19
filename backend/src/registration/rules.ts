import type { Championship, Registration } from '@shared/domain/types'

export const canRegister = (
  championship: Championship,
): { readonly ok: true } | { readonly ok: false; readonly message: string } =>
  championship.status === 'published'
    ? { ok: true }
    : { ok: false, message: 'La inscripción no está abierta en este campeonato' }

export const findRegistration = (
  registrations: readonly Registration[],
  championshipId: string,
  playerId: string,
): Registration | null =>
  registrations.find((r) => r.championshipId === championshipId && r.playerId === playerId) ?? null

export const registrationsOf = (
  registrations: readonly Registration[],
  championshipId: string,
): readonly Registration[] =>
  registrations
    .filter((r) => r.championshipId === championshipId)
    .sort((a, b) => a.registeredAt.localeCompare(b.registeredAt) || a.playerId.localeCompare(b.playerId))

export const newWebRegistration = (
  championshipId: string,
  playerId: string,
  registeredAt: string,
): Registration => ({
  championshipId,
  playerId,
  registeredAt,
  source: 'web',
  paid: false,
  paidAt: null,
})

export const newManualRegistration = (
  championshipId: string,
  playerId: string,
  registeredAt: string,
): Registration => ({ ...newWebRegistration(championshipId, playerId, registeredAt), source: 'manual' })

export const withPaid = (registration: Registration, paid: boolean, now: string): Registration => ({
  ...registration,
  paid,
  paidAt: paid ? (registration.paid ? registration.paidAt : now) : null,
})

// Registrations can be edited by hand until the championship is closed.
export const canEditRegistrations = (championship: Championship): boolean =>
  championship.status !== 'closed'
