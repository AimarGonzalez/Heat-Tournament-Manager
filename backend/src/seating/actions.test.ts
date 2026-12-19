import { describe, expect, it } from 'vitest'
import type { LiveResponse } from '@shared/api/contract'
import {
  buildDeps,
  dataOf,
  errorCodeOf,
  handlerFor,
  liveWorld,
  LIVE_ID,
  NOW,
  player,
  post,
  registration,
  seat,
  type World,
} from '../testing/fixtures'
import { championshipsTable } from '../competition/tables'
import { changeLogTable } from '../audit/tables'
import { tableAssignmentsTable } from './tables'

const call = (world: World, action: string, payload: unknown) => {
  const deps = buildDeps(world)
  return { deps, response: post(handlerFor(deps), action, 'token-boss', payload) }
}

const tablesOf = (live: LiveResponse['live']) =>
  live.tables.map((t) => t.players.map((p) => p.playerId))

describe('setTableCount', () => {
  it('updates the count, keeps seated players and appends empty tables', () => {
    const { deps, response } = call(liveWorld, 'setTableCount', { championshipId: LIVE_ID, tableCount: 3 })
    const { live } = dataOf<LiveResponse>(response)
    expect(tablesOf(live)).toEqual([['P0001', 'P0002'], ['P0003'], []])
    expect(deps.store.readAll(championshipsTable)[0]!.tableCount).toBe(3)
  })

  it('sends players of removed tables back to the bench', () => {
    const { deps, response } = call(liveWorld, 'setTableCount', { championshipId: LIVE_ID, tableCount: 1 })
    const { live } = dataOf<LiveResponse>(response)
    expect(tablesOf(live)).toEqual([['P0001', 'P0002']])
    expect(live.bench.map((p) => p.playerId).sort()).toEqual(['P0003', 'P0004'])
    expect(deps.store.readAll(tableAssignmentsTable).find((r) => r.playerId === 'P0003')!.tableNumber).toBeNull()
  })

  it('accepts zero tables', () => {
    const { response } = call(liveWorld, 'setTableCount', { championshipId: LIVE_ID, tableCount: 0 })
    expect(dataOf<LiveResponse>(response).live.bench).toHaveLength(4)
  })

  it.each([-1, 1.5, '2', null])('rejects tableCount %s', (tableCount) => {
    expect(errorCodeOf(call(liveWorld, 'setTableCount', { championshipId: LIVE_ID, tableCount }).response)).toBe(
      'INVALID_INPUT',
    )
  })

  it('requires an existing championship in progress', () => {
    expect(errorCodeOf(call(liveWorld, 'setTableCount', { tableCount: 2 }).response)).toBe('INVALID_INPUT')
    expect(errorCodeOf(call(liveWorld, 'setTableCount', { championshipId: 'zz', tableCount: 2 }).response)).toBe(
      'NOT_FOUND',
    )
    const published = { ...liveWorld, championships: [{ ...liveWorld.championships![0]!, status: 'published' as const }] }
    expect(errorCodeOf(call(published, 'setTableCount', { championshipId: LIVE_ID, tableCount: 2 }).response)).toBe(
      'CONFLICT',
    )
  })
})

describe('assignTables', () => {
  const benchWorld: World = {
    ...liveWorld,
    players: [
      player(1, { category: 1 }),
      player(2, { category: 1 }),
      player(3, { category: 2 }),
      player(4),
      liveWorld.players![4]!,
    ],
    assignments: [],
  }

  it('assigns by category: category 1 to table 1, the rest (also without category) to table 2', () => {
    const { response } = call(benchWorld, 'assignTables', { championshipId: LIVE_ID, mode: 'category' })
    const { live } = dataOf<LiveResponse>(response)
    expect(tablesOf(live).map((t) => [...t].sort())).toEqual([['P0001', 'P0002'], ['P0003', 'P0004']])
    expect(live.bench).toEqual([])
  })

  it('assigns randomly using the injected generator, leaving seated players where they are', () => {
    const world = { ...benchWorld, assignments: [seat(LIVE_ID, 'P0001', 2)] }
    const first = dataOf<LiveResponse>(
      call(world, 'assignTables', { championshipId: LIVE_ID, mode: 'random' }).response,
    )
    const second = dataOf<LiveResponse>(
      call(world, 'assignTables', { championshipId: LIVE_ID, mode: 'random' }).response,
    )
    expect(first.live.tables.flatMap((t) => t.players)).toHaveLength(4)
    expect(first.live.tables[1]!.players.map((p) => p.playerId)).toContain('P0001')
    expect(tablesOf(first.live)).toEqual(tablesOf(second.live))
  })

  it('rejects an unknown mode', () => {
    expect(errorCodeOf(call(liveWorld, 'assignTables', { championshipId: LIVE_ID, mode: 'x' }).response)).toBe(
      'INVALID_INPUT',
    )
    expect(errorCodeOf(call(liveWorld, 'assignTables', { championshipId: LIVE_ID }).response)).toBe('INVALID_INPUT')
  })

  it('creates the missing assignment rows for players without one', () => {
    const { deps } = call(benchWorld, 'assignTables', { championshipId: LIVE_ID, mode: 'random' })
    expect(deps.store.readAll(tableAssignmentsTable)).toHaveLength(4)
  })
})

describe('emptyTables', () => {
  it('returns every seated player to the bench', () => {
    const { response } = call(liveWorld, 'emptyTables', { championshipId: LIVE_ID })
    const { live } = dataOf<LiveResponse>(response)
    expect(tablesOf(live)).toEqual([[], []])
    expect(live.bench).toHaveLength(4)
  })

  it('requires a championship in progress', () => {
    expect(errorCodeOf(call(liveWorld, 'emptyTables', {}).response)).toBe('INVALID_INPUT')
    expect(errorCodeOf(call(liveWorld, 'emptyTables', { championshipId: 'zz' }).response)).toBe('NOT_FOUND')
  })
})

describe('movePlayer', () => {
  const move = (payload: object) => call(liveWorld, 'movePlayer', { championshipId: LIVE_ID, ...payload }).response

  it('moves a player to another table and back to the bench', () => {
    expect(tablesOf(dataOf<LiveResponse>(move({ playerId: 'P0004', tableNumber: 2 })).live)).toEqual([
      ['P0001', 'P0002'],
      ['P0003', 'P0004'],
    ])
    expect(dataOf<LiveResponse>(move({ playerId: 'P0001', tableNumber: null })).live.bench.map((p) => p.playerId)).toContain(
      'P0001',
    )
  })

  it('creates the assignment row when the player had none', () => {
    const world = { ...liveWorld, assignments: [] }
    const deps = buildDeps(world)
    post(handlerFor(deps), 'movePlayer', 'token-boss', { championshipId: LIVE_ID, playerId: 'P0001', tableNumber: 1 })
    const rows = deps.store.readAll(tableAssignmentsTable)
    expect(rows).toHaveLength(4)
    expect(rows.find((r) => r.playerId === 'P0001')).toEqual(seat(LIVE_ID, 'P0001', 1))
  })

  it('rejects out of range tables, missing fields and non-integers', () => {
    expect(errorCodeOf(move({ playerId: 'P0001', tableNumber: 3 }))).toBe('INVALID_INPUT')
    expect(errorCodeOf(move({ playerId: 'P0001', tableNumber: 0 }))).toBe('INVALID_INPUT')
    expect(errorCodeOf(move({ playerId: 'P0001' }))).toBe('INVALID_INPUT')
    expect(errorCodeOf(move({ playerId: 'P0001', tableNumber: 1.5 }))).toBe('INVALID_INPUT')
    expect(errorCodeOf(move({ tableNumber: 1 }))).toBe('INVALID_INPUT')
  })

  it('answers NOT_FOUND for a player not registered in the championship', () => {
    expect(errorCodeOf(move({ playerId: 'P0005', tableNumber: 1 }))).toBe('NOT_FOUND')
  })

  it('answers NOT_FOUND for an unknown championship', () => {
    expect(
      errorCodeOf(call(liveWorld, 'movePlayer', { championshipId: 'zz', playerId: 'P0001', tableNumber: 1 }).response),
    ).toBe('NOT_FOUND')
  })
})

describe('home cache', () => {
  it('shows table changes in getHome right after the write', () => {
    const deps = buildDeps({ ...liveWorld, registrations: [...liveWorld.registrations!, registration(LIVE_ID, 'P0005')] })
    const handle = handlerFor(deps)
    post(handle, 'getHome')
    post(handle, 'movePlayer', 'token-boss', { championshipId: LIVE_ID, playerId: 'P0005', tableNumber: 2 })
    const home = dataOf<{ live: LiveResponse['live'] }>(post(handle, 'getHome'))
    expect(home.live.tables[1]!.players.map((p) => p.playerId)).toContain('P0005')
  })
})

describe('audit', () => {
  const logOf = (action: string, payload: object) =>
    call(liveWorld, action, { championshipId: LIVE_ID, ...payload }).deps.store.readAll(changeLogTable)

  it('logs a table count change', () => {
    expect(logOf('setTableCount', { tableCount: 3 })).toEqual([
      {
        timestamp: NOW.toISOString(),
        actorId: 'P0005',
        entity: 'Tables',
        entityKey: LIVE_ID,
        oldValue: JSON.stringify({ tableCount: 2 }),
        newValue: JSON.stringify({ tableCount: 3 }),
      },
    ])
  })

  it('logs assigning, emptying and moving with a compact summary', () => {
    const [assigned] = logOf('assignTables', { mode: 'random' })
    expect(assigned).toMatchObject({ entity: 'Tables', entityKey: LIVE_ID, actorId: 'P0005' })
    expect(JSON.parse(assigned!.newValue)).toMatchObject({ action: 'assignTables', mode: 'random' })
    expect(JSON.parse(logOf('emptyTables', {})[0]!.newValue)).toMatchObject({ action: 'emptyTables' })
    const [moved] = logOf('movePlayer', { playerId: 'P0004', tableNumber: 2 })
    expect(JSON.parse(moved!.oldValue)).toEqual({ playerId: 'P0004', tableNumber: null })
    expect(JSON.parse(moved!.newValue)).toEqual({ playerId: 'P0004', tableNumber: 2 })
  })

  it('does not log rejected actions', () => {
    expect(logOf('setTableCount', { tableCount: -1 })).toEqual([])
    expect(logOf('movePlayer', { playerId: 'P0004', tableNumber: 9 })).toEqual([])
  })
})
