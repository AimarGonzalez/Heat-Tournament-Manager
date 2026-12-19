import type { CannotValidateReason } from '@shared/domain/validation'

export const cannotValidateMessage = (reason: CannotValidateReason): string => {
  switch (reason) {
    case 'is_subject':
      return 'No puedes validar tus propios datos'
    case 'entered_data':
      return 'No puedes validar datos que has introducido tú'
    case 'different_table':
      return 'Solo los jugadores de la misma mesa pueden validar esto'
    case 'already_validated':
      return 'Ya has validado esto'
  }
}
