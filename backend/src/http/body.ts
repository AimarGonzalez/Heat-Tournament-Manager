import { fail, type ApiResponse, type PostBody } from '@shared/api/contract'

export const parseBody = (contents: string | undefined): PostBody | null => {
  try {
    const body: unknown = JSON.parse(contents ?? '')
    if (typeof body !== 'object' || body === null) return null
    const { action, idToken, payload } = body as Record<string, unknown>
    if (typeof action !== 'string') return null
    if (idToken !== undefined && typeof idToken !== 'string') return null
    return { action, idToken, payload }
  } catch {
    return null
  }
}

export type RouteRequest = {
  readonly method: 'GET' | 'POST'
  readonly action: string
  readonly idToken?: string
  readonly payload?: unknown
}

export type RequestHandler = (request: RouteRequest) => ApiResponse<unknown>

export type GetEvent = { readonly parameter?: Readonly<Record<string, string>> }
export type PostEvent = { readonly postData?: { readonly contents: string } }

export const createEntryPoints = (handle: RequestHandler) => ({
  doGet: (e: GetEvent): ApiResponse<unknown> =>
    handle({ method: 'GET', action: e.parameter?.action ?? '' }),
  doPost: (e: PostEvent): ApiResponse<unknown> => {
    const body = parseBody(e.postData?.contents)
    return body === null
      ? fail('INVALID_INPUT', 'La petición no es válida')
      : handle({ method: 'POST', ...body })
  },
})
