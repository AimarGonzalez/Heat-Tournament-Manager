import { fail, ok, type ApiResponse } from '@shared/api/contract'

export const handleRequest = (action: string, _payload?: unknown): ApiResponse<unknown> => {
  switch (action) {
    case 'ping':
      return ok({ status: 'ok' })
    default:
      return fail('NOT_FOUND', `Unknown action: ${action}`)
  }
}
