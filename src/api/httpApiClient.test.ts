import { createHttpApiClient } from './httpApiClient'
import type { FetchFn } from './httpApiClient'

type Call = { readonly url: string; readonly init?: RequestInit }

const fakeFetch = (body: unknown): { fetchFn: FetchFn; calls: Call[] } => {
  const calls: Call[] = []
  const fetchFn: FetchFn = async (url, init) => {
    calls.push({ url, init })
    return new Response(JSON.stringify(body), { status: 200 })
  }
  return { fetchFn, calls }
}

const homeBody = { ok: true, data: { championship: null, registeredPlayers: [] } }

describe('createHttpApiClient', () => {
  it('reads public actions with GET and the action in the query string', async () => {
    const { fetchFn, calls } = fakeFetch(homeBody)
    const client = createHttpApiClient({ baseUrl: 'https://api.test/exec', getIdToken: () => null, forcePost: false, fetchFn })

    const response = await client.getHome()

    expect(response).toEqual(homeBody)
    expect(calls).toEqual([{ url: 'https://api.test/exec?action=getHome', init: undefined }])
  })

  it('sends session actions as text/plain POST with action, token and payload', async () => {
    const { fetchFn, calls } = fakeFetch({ ok: true, data: { registeredCount: 4, alreadyRegistered: false } })
    const client = createHttpApiClient({ baseUrl: 'https://api.test/exec', getIdToken: () => 'tok', forcePost: false, fetchFn })

    await client.register({ championshipId: 'C1' })

    expect(calls[0].url).toBe('https://api.test/exec')
    expect(calls[0].init?.method).toBe('POST')
    expect(calls[0].init?.headers).toEqual({ 'Content-Type': 'text/plain' })
    expect(JSON.parse(calls[0].init?.body as string)).toEqual({
      action: 'register',
      idToken: 'tok',
      payload: { championshipId: 'C1' },
    })
  })

  it('sends public actions as POST with the token when debug forces POST', async () => {
    const { fetchFn, calls } = fakeFetch(homeBody)
    const client = createHttpApiClient({ baseUrl: 'https://test.api/exec', getIdToken: () => 'adm', forcePost: true, fetchFn })

    await client.getHome()

    expect(calls[0].init?.method).toBe('POST')
    expect(JSON.parse(calls[0].init?.body as string)).toMatchObject({ action: 'getHome', idToken: 'adm' })
  })

  it('answers UNAUTHENTICATED without calling the network when a session action has no token', async () => {
    const { fetchFn, calls } = fakeFetch({})
    const client = createHttpApiClient({ baseUrl: 'u', getIdToken: () => null, forcePost: false, fetchFn })

    const response = await client.getSession()

    expect(response).toMatchObject({ ok: false, error: { code: 'UNAUTHENTICATED' } })
    expect(calls).toHaveLength(0)
  })

  it('turns network failures into an INTERNAL error', async () => {
    const fetchFn: FetchFn = async () => {
      throw new TypeError('offline')
    }
    const client = createHttpApiClient({ baseUrl: 'u', getIdToken: () => null, forcePost: false, fetchFn })

    expect(await client.getHome()).toMatchObject({ ok: false, error: { code: 'INTERNAL' } })
  })

  it('turns a non-JSON response into an INTERNAL error', async () => {
    const fetchFn: FetchFn = async () => new Response('<html>', { status: 200 })
    const client = createHttpApiClient({ baseUrl: 'u', getIdToken: () => null, forcePost: false, fetchFn })

    expect(await client.ping()).toMatchObject({ ok: false, error: { code: 'INTERNAL' } })
  })
})
