import { createMockApiClient } from './mockApiClient'
import { createMockDataset, createMockDebugDataset } from './mockData'

const now = () => new Date('2030-03-01T10:00:00')

const clientFor = (token: string | null, dataset = createMockDataset(now())) =>
  createMockApiClient({ dataset, getIdToken: () => token, now })

describe('mock api client', () => {
  it('never exposes email or payment in the public home response', async () => {
    const home = await clientFor(null).getHome()

    expect(JSON.stringify(home)).not.toMatch(/email|paid|example\.com/)
  })

  it('has no upcoming championship once every date has passed', async () => {
    const client = createMockApiClient({
      dataset: createMockDataset(now()),
      getIdToken: () => null,
      now: () => new Date('2031-01-01T00:00:00'),
    })

    const home = await client.getHome()

    expect(home.ok && home.data.championship).toBeNull()
  })

  it('registers a player once and reports the count', async () => {
    const client = clientFor('mock:P0005')

    const first = await client.register({ championshipId: 'C0001' })
    const second = await client.register({ championshipId: 'C0001' })

    expect(first).toEqual({ ok: true, data: { registeredCount: 4, alreadyRegistered: false } })
    expect(second).toEqual({ ok: true, data: { registeredCount: 4, alreadyRegistered: true } })
  })

  it('answers CONFLICT when registering in a championship that is not published', async () => {
    const dataset = createMockDataset(now())
    const draft = { ...dataset, championship: { ...dataset.championship!, status: 'draft' as const } }
    const client = clientFor('mock:P0005', draft)

    expect(await client.register({ championshipId: 'C0001' })).toMatchObject({
      ok: false,
      error: { code: 'CONFLICT' },
    })
  })

  it('answers NOT_FOUND when registering in an unknown championship', async () => {
    expect(await clientFor('mock:P0005').register({ championshipId: 'nope' })).toMatchObject({
      ok: false,
      error: { code: 'NOT_FOUND' },
    })
  })

  it('rejects session actions without a valid token', async () => {
    expect(await clientFor(null).register({ championshipId: 'C0001' })).toMatchObject({
      ok: false,
      error: { code: 'UNAUTHENTICATED' },
    })
  })

  it('rejects an alias that is too long', async () => {
    const response = await clientFor('mock:P0002').updateProfile({ alias: 'x'.repeat(31) })

    expect(response).toMatchObject({ ok: false, error: { code: 'INVALID_INPUT' } })
  })

  it('requires an admin for every action in the test environment', async () => {
    const dataset = createMockDebugDataset(now())

    expect(await clientFor(null, dataset).getHome()).toMatchObject({ ok: false, error: { code: 'UNAUTHENTICATED' } })
    expect(await clientFor('mock:P0901', dataset).getHome()).toMatchObject({ ok: false, error: { code: 'FORBIDDEN' } })
    expect((await clientFor('mock:P0001', dataset).getHome()).ok).toBe(true)
  })
})
