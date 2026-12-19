import { createMockApiClient } from './mockApiClient'
import { createMockDataset, createMockDebugDataset } from './mockData'
import type { MockDataset } from './mockData'

const now = () => new Date('2030-03-01T10:00:00')

const clientFor = (token: string | null, dataset: MockDataset = createMockDataset(now())) =>
  createMockApiClient({ dataset, getIdToken: () => token, now, random: () => 0.5 })

const withoutChampionship = (dataset: MockDataset, championshipId: string): MockDataset => ({
  ...dataset,
  championships: dataset.championships.map((c) =>
    c.championshipId === championshipId ? { ...c, status: 'draft' as const } : c,
  ),
})

describe('mock api client (runs the backend router)', () => {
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

  it('shows the live championship in the home with standings and tables', async () => {
    const home = await clientFor(null).getHome()

    expect(home.ok && home.data.live?.name).toBe('Campeonato de Invierno')
    expect(home.ok && home.data.live?.tables).toHaveLength(2)
    expect(home.ok && home.data.live?.standings[0]?.rank).toBe(1)
  })

  it('registers a player once and reports the count', async () => {
    const client = clientFor('mock:P0005')

    const first = await client.register({ championshipId: 'C0001' })
    const second = await client.register({ championshipId: 'C0001' })

    expect(first).toEqual({ ok: true, data: { registeredCount: 4, alreadyRegistered: false } })
    expect(second).toEqual({ ok: true, data: { registeredCount: 4, alreadyRegistered: true } })
  })

  it('answers CONFLICT when registering in a championship that is not published', async () => {
    const client = clientFor('mock:P0005', withoutChampionship(createMockDataset(now()), 'C0001'))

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
    expect(await clientFor('garbage').getSession()).toMatchObject({
      ok: false,
      error: { code: 'UNAUTHENTICATED' },
    })
  })

  it('rejects an alias that is too long', async () => {
    const response = await clientFor('mock:P0002').updateProfile({ alias: 'x'.repeat(31) })

    expect(response).toMatchObject({ ok: false, error: { code: 'INVALID_INPUT' } })
  })

  it('stores an uploaded avatar in memory and clears it on remove', async () => {
    const client = clientFor('mock:P0002')

    const uploaded = await client.uploadAvatar({ mimeType: 'image/jpeg', dataBase64: 'QUJD' })
    const removed = await client.removeAvatar({})

    expect(uploaded).toMatchObject({ ok: true, data: { player: { avatarUrl: 'data:image/jpeg;base64,QUJD' } } })
    expect(removed).toMatchObject({ ok: true, data: { player: { avatarUrl: '' } } })
  })

  it('answers FORBIDDEN to a non admin using an admin action', async () => {
    const response = await clientFor('mock:P0002').setTableCount({ championshipId: 'C0000', tableCount: 3 })

    expect(response).toMatchObject({ ok: false, error: { code: 'FORBIDDEN' } })
  })

  it('lets an admin change the table count and reflects it in the live data', async () => {
    const client = clientFor('mock:P0001')

    const changed = await client.setTableCount({ championshipId: 'C0000', tableCount: 3 })

    expect(changed.ok && changed.data.live.tableCount).toBe(3)
  })

  it('lets a seated player save results only for their own table', async () => {
    const client = clientFor('mock:P0002')

    const own = await client.saveRaceResults({
      championshipId: 'C0000',
      raceNumber: 3,
      tableNumber: 1,
      positions: [{ playerId: 'P0002', position: 1 }],
    })
    const other = await client.saveRaceResults({
      championshipId: 'C0000',
      raceNumber: 3,
      tableNumber: 2,
      positions: [{ playerId: 'P0006', position: 1 }],
    })

    expect(own.ok).toBe(true)
    expect(other).toMatchObject({ ok: false, error: { code: 'FORBIDDEN' } })
  })

  it('requires an admin for every action in the test environment', async () => {
    const dataset = createMockDebugDataset(now())

    expect(await clientFor(null, dataset).getHome()).toMatchObject({ ok: false, error: { code: 'UNAUTHENTICATED' } })
    expect(await clientFor('mock:P0901', dataset).getHome()).toMatchObject({ ok: false, error: { code: 'FORBIDDEN' } })
    expect((await clientFor('mock:P0001', dataset).getHome()).ok).toBe(true)
  })

  it('generates a debug championship only in the test environment', async () => {
    const request = { playerCount: 4, fillResults: false }

    const production = await clientFor('mock:P0001').generateDebugChampionship(request)
    const test = await clientFor('mock:P0001', createMockDebugDataset(now())).generateDebugChampionship(request)

    expect(production.ok).toBe(false)
    expect(test.ok).toBe(true)
  })

  it('saves cards and validates a position through the backend router', async () => {
    const saved = await clientFor('mock:P0003').saveRaceCards({
      championshipId: 'C0000',
      raceNumber: 3,
      playerId: 'P0002',
      cardIds: ['K01'],
    })
    const validated = await clientFor('mock:P0005').validate({
      championshipId: 'C0000',
      raceNumber: 1,
      playerId: 'P0004',
      kind: 'position',
    })

    expect(saved.ok && saved.data.live.cards.some((c) => c.raceNumber === 3 && c.playerId === 'P0002')).toBe(true)
    expect(validated.ok && validated.data.live.results.find((r) => r.raceNumber === 1 && r.playerId === 'P0004')?.validatorIds).toEqual(['P0005'])
  })

  it('lets an admin force the closing and returns the finished championship', async () => {
    const closed = await clientFor('mock:P0001').closeChampionship({ championshipId: 'C0000', force: true })

    expect(closed.ok && closed.data.finished.forcedClose).toBe(true)
    expect(closed.ok && closed.data.finished.podium.gold.length).toBeGreaterThan(0)
  })

  it('serves the trophy room of the current and of an older season', async () => {
    const current = await clientFor(null).getTrophyRoom({})
    const older = await clientFor(null).getTrophyRoom({ seasonId: 'S0000' })

    expect(current.ok && current.data.season?.seasonId).toBe('S0001')
    expect(older.ok && older.data.season?.isCurrent).toBe(false)
    expect(older.ok && older.data.entries.length).toBeGreaterThan(0)
  })
})
