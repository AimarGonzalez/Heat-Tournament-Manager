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

const homeBody = { ok: true, data: { championship: null, registeredPlayers: [], live: null, lastFinished: null } }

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

  it('sends the avatar actions with their own name and payload', async () => {
    const { fetchFn, calls } = fakeFetch({ ok: true, data: {} })
    const client = createHttpApiClient({ baseUrl: 'https://api.test/exec', getIdToken: () => 'tok', forcePost: false, fetchFn })

    await client.uploadAvatar({ mimeType: 'image/jpeg', dataBase64: 'QUJD' })
    await client.removeAvatar({})

    expect(calls.map((call) => JSON.parse(call.init?.body as string))).toEqual([
      { action: 'uploadAvatar', idToken: 'tok', payload: { mimeType: 'image/jpeg', dataBase64: 'QUJD' } },
      { action: 'removeAvatar', idToken: 'tok', payload: {} },
    ])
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

  it.each([
    ['startChampionship', { championshipId: 'C1', raceCount: 3 }],
    ['setTableCount', { championshipId: 'C1', tableCount: 2 }],
    ['assignTables', { championshipId: 'C1', mode: 'random' }],
    ['emptyTables', { championshipId: 'C1' }],
    ['movePlayer', { championshipId: 'C1', playerId: 'P1', tableNumber: null }],
    ['setPlayerCategory', { playerId: 'P1', category: 2 }],
    ['saveRaceResults', { championshipId: 'C1', raceNumber: 1, tableNumber: 1, positions: [] }],
    ['generateDebugChampionship', { playerCount: 8, fillResults: true }],
  ] as const)('sends %s as an authenticated POST', async (action, payload) => {
    const { fetchFn, calls } = fakeFetch({ ok: true, data: {} })
    const client = createHttpApiClient({ baseUrl: 'u', getIdToken: () => 'tok', forcePost: false, fetchFn })

    await (client[action] as (request: unknown) => Promise<unknown>)(payload)

    expect(calls[0].init?.method).toBe('POST')
    expect(JSON.parse(calls[0].init?.body as string)).toEqual({ action, idToken: 'tok', payload })
  })

  it('answers UNAUTHENTICATED without a request when an admin action has no token', async () => {
    const { fetchFn, calls } = fakeFetch({})
    const client = createHttpApiClient({ baseUrl: 'u', getIdToken: () => null, forcePost: false, fetchFn })

    const response = await client.emptyTables({ championshipId: 'C1' })

    expect(response).toMatchObject({ ok: false, error: { code: 'UNAUTHENTICATED' } })
    expect(calls).toHaveLength(0)
  })

  it.each([
    ['null', null],
    ['a string', 'hola'],
    ['an object without ok', { data: 1 }],
    ['ok true without data', { ok: true }],
    ['ok false without error', { ok: false }],
    ['an error with a numeric code', { ok: false, error: { code: 5, message: 'x' } }],
    ['an error without message', { ok: false, error: { code: 'INTERNAL' } }],
  ])('maps %s to an INTERNAL error', async (_label, body) => {
    const { fetchFn } = fakeFetch(body)
    const client = createHttpApiClient({ baseUrl: 'u', getIdToken: () => null, forcePost: false, fetchFn })

    expect(await client.ping()).toMatchObject({ ok: false, error: { code: 'INTERNAL' } })
  })

  it('passes a well-formed error envelope through', async () => {
    const body = { ok: false, error: { code: 'FORBIDDEN', message: 'No' } }
    const { fetchFn } = fakeFetch(body)
    const client = createHttpApiClient({ baseUrl: 'u', getIdToken: () => null, forcePost: false, fetchFn })

    expect(await client.ping()).toEqual(body)
  })

  it('sends each R3 action with its own name and payload', async () => {
    const { fetchFn, calls } = fakeFetch({ ok: true, data: {} })
    const client = createHttpApiClient({ baseUrl: 'u', getIdToken: () => 'tok', forcePost: false, fetchFn })

    await client.saveRaceCards({ championshipId: 'C1', raceNumber: 1, playerId: 'P1', cardIds: ['K1'] })
    await client.validate({ championshipId: 'C1', raceNumber: 1, playerId: 'P1', kind: 'cards' })
    await client.closeChampionship({ championshipId: 'C1', force: true })
    await client.getTrophyRoom({ seasonId: 'S1' })

    const posted = calls.slice(0, 3).map((call) => JSON.parse(call.init?.body as string))
    expect(posted.map((body) => body.action)).toEqual(['saveRaceCards', 'validate', 'closeChampionship'])
    expect(posted[2].payload).toEqual({ championshipId: 'C1', force: true })
    expect(calls[3]).toEqual({ url: 'u?action=getTrophyRoom', init: undefined })
  })
})
