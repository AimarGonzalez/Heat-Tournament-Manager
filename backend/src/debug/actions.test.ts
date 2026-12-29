import { describe, expect, it } from 'vitest'
import type { GenerateDebugChampionshipResponse, GetHomeResponse } from '@shared/api/contract'
import { championshipDatesTable, championshipsTable, seasonsTable } from '../competition/tables'
import { playersTable } from '../identity/tables'
import { registrationsTable } from '../registration/tables'
import { resultsTable } from '../results/tables'
import { tableAssignmentsTable } from '../seating/tables'
import {
  buildDeps,
  championship,
  dataOf,
  defaultWorld,
  errorCodeOf,
  handlerFor,
  liveWorld,
  post,
  seededRandom,
  type World,
} from '../testing/fixtures'

const noChampionships: World = { ...defaultWorld, championships: [], dates: [], registrations: [] }

const generate = (payload: unknown, options: Parameters<typeof buildDeps>[1] = { environment: 'test' }, world = noChampionships) => {
  const deps = buildDeps(world, options)
  return { deps, response: post(handlerFor(deps), 'generateDebugChampionship', 'token-boss', payload) }
}

describe('generateDebugChampionship access', () => {
  it('is forbidden in production, even for admins, and writes nothing', () => {
    const { deps, response } = generate({ playerCount: 4, fillResults: false }, { environment: 'production' })
    expect(errorCodeOf(response)).toBe('FORBIDDEN')
    expect(deps.store.readAll(playersTable)).toHaveLength(2)
  })

  it('is forbidden for non admins and unauthenticated users in test', () => {
    const deps = buildDeps(defaultWorld, { environment: 'test' })
    const handle = handlerFor(deps)
    const payload = { playerCount: 4, fillResults: false }
    expect(errorCodeOf(post(handle, 'generateDebugChampionship', 'token-p1', payload))).toBe('FORBIDDEN')
    expect(errorCodeOf(post(handle, 'generateDebugChampionship', undefined, payload))).toBe('UNAUTHENTICATED')
  })
})

describe('generateDebugChampionship', () => {
  it('creates fake players, a published championship and its registrations', () => {
    const { deps, response } = generate({ playerCount: 5, fillResults: false })
    const { championshipId } = dataOf<GenerateDebugChampionshipResponse>(response)
    expect(championshipId).toBe('2027-01')
    const players = deps.store.readAll(playersTable)
    expect(players.slice(2).map((p) => [p.playerId, p.email])).toEqual([
      ['P0003', 'debug+3@example.invalid'],
      ['P0004', 'debug+4@example.invalid'],
      ['P0005', 'debug+5@example.invalid'],
      ['P0006', 'debug+6@example.invalid'],
      ['P0007', 'debug+7@example.invalid'],
    ])
    expect(deps.store.readAll(registrationsTable).filter((r) => r.championshipId === championshipId)).toHaveLength(5)
    expect(deps.store.readAll(resultsTable)).toEqual([])
  })

  it('ids follow the existing championships of the current season', () => {
    const { response } = generate({ playerCount: 2, fillResults: false })
    expect(dataOf<GenerateDebugChampionshipResponse>(response).championshipId).toBe('2027-01')
    const { response: second } = generate(
      { playerCount: 2, fillResults: false },
      { environment: 'test' },
      { ...defaultWorld, seasons: [{ seasonId: '2027', name: '2027', isCurrent: true }], championships: [championship('2027-01')] },
    )
    expect(dataOf<GenerateDebugChampionshipResponse>(second).championshipId).toBe('2027-02')
  })

  it('creates a current season when there is none, and reuses it otherwise', () => {
    const { deps } = generate({ playerCount: 2, fillResults: false })
    expect(deps.store.readAll(seasonsTable)).toEqual([{ seasonId: '2027', name: '2027', isCurrent: true }])
    const withSeason = generate(
      { playerCount: 2, fillResults: false },
      { environment: 'test' },
      { ...defaultWorld, seasons: [{ seasonId: 'S9', name: 'S9', isCurrent: true }] },
    )
    expect(withSeason.deps.store.readAll(seasonsTable)).toHaveLength(1)
    expect(withSeason.deps.store.readAll(championshipsTable).at(-1)!.seasonId).toBe('S9')
  })

  it('appears as the upcoming championship in getHome, with a date today', () => {
    const { deps } = generate({ playerCount: 3, fillResults: false })
    const home = dataOf<GetHomeResponse>(post(handlerFor(deps), 'getHome', 'token-boss'))
    expect(home.championship?.championshipId).toBe('2027-01')
    expect(home.championship?.dates[0]).toMatchObject({ date: '2027-01-10' })
    expect(home.registeredPlayers).toHaveLength(3)
    expect(deps.store.readAll(championshipDatesTable).at(-1)!.eventId).toBe('event-2027-01-10')
  })

  it('with fillResults starts it with 3 races on 2 tables and fills every position', () => {
    const { deps, response } = generate({ playerCount: 7, fillResults: true })
    const { championshipId } = dataOf<GenerateDebugChampionshipResponse>(response)
    expect(deps.store.readAll(championshipsTable).find((c) => c.championshipId === championshipId)).toMatchObject({
      status: 'in_progress',
      raceCount: 3,
      tableCount: 2,
    })
    const seats = deps.store.readAll(tableAssignmentsTable)
    expect(seats).toHaveLength(7)
    expect(seats.every((s) => s.tableNumber === 1 || s.tableNumber === 2)).toBe(true)
    const results = deps.store.readAll(resultsTable)
    expect(results).toHaveLength(21)
    ;[1, 2].forEach((table) => {
      const size = seats.filter((s) => s.tableNumber === table).length
      ;[1, 2, 3].forEach((race) => {
        const positions = results.filter((r) => r.tableNumber === table && r.raceNumber === race).map((r) => r.position)
        expect(positions.sort()).toEqual(Array.from({ length: size }, (_, i) => i + 1))
      })
    })
    const live = dataOf<GetHomeResponse>(post(handlerFor(deps), 'getHome', 'token-boss')).live
    expect(live?.races.every((r) => r.finished)).toBe(true)
    expect(live?.standings).toHaveLength(7)
  })

  it('is deterministic with the injected random generator', () => {
    const run = () => generate({ playerCount: 6, fillResults: true }, { environment: 'test', random: seededRandom(5) })
    expect(run().deps.store.readAll(resultsTable)).toEqual(run().deps.store.readAll(resultsTable))
  })

  it('refuses to start a debug championship while another is in progress, without writing anything', () => {
    const { deps, response } = generate({ playerCount: 3, fillResults: true }, { environment: 'test' }, liveWorld)
    expect(errorCodeOf(response)).toBe('CONFLICT')
    expect(deps.store.readAll(playersTable)).toHaveLength(5)
  })

  it('still allows a published debug championship while another is in progress', () => {
    expect(generate({ playerCount: 3, fillResults: false }, { environment: 'test' }, liveWorld).response.ok).toBe(true)
  })

  it.each([
    [{ playerCount: 0, fillResults: false }],
    [{ playerCount: 101, fillResults: false }],
    [{ playerCount: 2.5, fillResults: false }],
    [{ playerCount: '4', fillResults: false }],
    [{ playerCount: 4 }],
    [{ playerCount: 4, fillResults: 'yes' }],
    [{}],
  ])('validates the input %j', (payload) => {
    const { deps, response } = generate(payload)
    expect(errorCodeOf(response)).toBe('INVALID_INPUT')
    expect(deps.store.readAll(playersTable)).toHaveLength(2)
  })
})
