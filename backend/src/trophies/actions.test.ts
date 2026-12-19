import { describe, expect, it } from 'vitest'
import type { GetTrophyRoomResponse } from '@shared/api/contract'
import { seasonsTable } from '../competition/tables'
import {
  buildDeps,
  championship,
  dataOf,
  defaultWorld,
  errorCodeOf,
  handlerFor,
  player,
  post,
  raceResult,
  type World,
} from '../testing/fixtures'

const closed = (id: string, seasonId: string) => championship(id, { seasonId, status: 'closed', raceCount: 1 })

// 2027: c1 -> P1, P2, P3; c2 -> P2, P1, P3 (+ P4 fourth). 2026: c0 -> P3 first. 2027-03 is not closed.
const world: World = {
  ...defaultWorld,
  players: [player(1), ...[2, 3, 4].map((n) => player(n, { email: `secret${n}@example.com` }))],
  seasons: [
    { seasonId: '2026', name: 'Season 2026', isCurrent: false },
    { seasonId: '2027', name: 'Season 2027', isCurrent: true },
  ],
  championships: [closed('2027-01', '2027'), closed('2027-02', '2027'), closed('2026-01', '2026'), championship('2027-03', { seasonId: '2027', status: 'in_progress' })],
  results: [
    raceResult('2027-01', 1, 'P0001', 1, 1),
    raceResult('2027-01', 1, 'P0002', 1, 2),
    raceResult('2027-01', 1, 'P0003', 1, 3),
    raceResult('2027-02', 1, 'P0002', 1, 1),
    raceResult('2027-02', 1, 'P0001', 1, 2),
    raceResult('2027-02', 1, 'P0003', 1, 3),
    raceResult('2027-02', 1, 'P0004', 1, 4),
    raceResult('2026-01', 1, 'P0003', 1, 1),
    raceResult('2027-03', 1, 'P0004', 1, 1),
  ],
}

const room = (seasonId?: string, w: World = world) =>
  post(handlerFor(buildDeps(w)), 'getTrophyRoom', undefined, seasonId === undefined ? {} : { seasonId })

describe('getTrophyRoom', () => {
  it('is public: no login needed in production', () => {
    expect(room().ok).toBe(true)
  })

  it('requires an admin in the test environment', () => {
    const deps = buildDeps(world, { environment: 'test' })
    const handle = handlerFor(deps)
    expect(errorCodeOf(post(handle, 'getTrophyRoom', undefined, {}))).toBe('UNAUTHENTICATED')
    expect(errorCodeOf(post(handle, 'getTrophyRoom', 'token-p1', {}))).toBe('FORBIDDEN')
    expect(post(handle, 'getTrophyRoom', 'token-boss', {}).ok).toBe(true)
  })

  it('shows the current season by default, ordered by gold, silver, bronze, then season points (TRO-03, TRO-04)', () => {
    const data = dataOf<GetTrophyRoomResponse>(room())
    expect(data.season).toEqual({ seasonId: '2027', name: 'Season 2027', isCurrent: true })
    expect(data.entries.map((e) => [e.player.playerId, e.gold, e.silver, e.bronze, e.seasonPoints])).toEqual([
      ['P0001', 1, 1, 0, 15],
      ['P0002', 1, 1, 0, 15],
      ['P0003', 0, 0, 2, 8],
      ['P0004', 0, 0, 0, 3],
    ])
  })

  it('lists the seasons newest first for the selector', () => {
    const data = dataOf<GetTrophyRoomResponse>(room())
    expect(data.seasons.map((s) => s.seasonId)).toEqual(['2027', '2026'])
  })

  it('can show a previous season, reset per season (TEM-03)', () => {
    const data = dataOf<GetTrophyRoomResponse>(room('2026'))
    expect(data.season?.seasonId).toBe('2026')
    expect(data.entries.map((e) => [e.player.playerId, e.gold])).toEqual([['P0003', 1]])
  })

  it('ignores championships that are not closed', () => {
    const data = dataOf<GetTrophyRoomResponse>(room())
    expect(data.entries.find((e) => e.player.playerId === 'P0004')?.gold).toBe(0)
  })

  it('answers NOT_FOUND for an unknown season', () => {
    expect(errorCodeOf(room('1999'))).toBe('NOT_FOUND')
  })

  it('is empty without seasons or without a current season', () => {
    const none = dataOf<GetTrophyRoomResponse>(room(undefined, { ...world, seasons: [] }))
    expect(none).toEqual({ season: null, seasons: [], entries: [] })
    const noCurrent = dataOf<GetTrophyRoomResponse>(
      room(undefined, { ...world, seasons: world.seasons!.map((s) => ({ ...s, isCurrent: false })) }),
    )
    expect(noCurrent.season).toBeNull()
    expect(noCurrent.entries).toEqual([])
  })

  it('does not expose private data', () => {
    const text = JSON.stringify(dataOf(room()))
    expect(text).not.toContain('@example.com')
    expect(text).not.toContain('"email"')
  })

  it('is cached and refreshed after a write that invalidates the public cache', () => {
    const deps = buildDeps(world)
    const handle = handlerFor(deps)
    const first = dataOf<GetTrophyRoomResponse>(post(handle, 'getTrophyRoom', undefined, {}))
    deps.store.update(seasonsTable, (s) => s.seasonId === '2027', { name: 'Renamed' })
    expect(dataOf<GetTrophyRoomResponse>(post(handle, 'getTrophyRoom', undefined, {})).season?.name).toBe(first.season?.name)
    post(handle, 'updateProfile', 'token-p1', { alias: 'Flash' })
    const after = dataOf<GetTrophyRoomResponse>(post(handle, 'getTrophyRoom', undefined, {}))
    expect(after.season?.name).toBe('Renamed')
    expect(after.entries.find((e) => e.player.playerId === 'P0001')?.player.alias).toBe('Flash')
  })

  it('shows a championship in the trophy room right after it is closed', () => {
    const live: World = {
      ...world,
      championships: [
        championship('2027-03', { seasonId: '2027', status: 'in_progress', raceCount: 1, tableCount: 1 }),
      ],
      results: [raceResult('2027-03', 1, 'P0004', 1, 1)],
      assignments: [{ championshipId: '2027-03', playerId: 'P0004', tableNumber: 1 }],
      registrations: [{ ...defaultWorld.registrations![0]!, championshipId: '2027-03', playerId: 'P0004' }],
    }
    const deps = buildDeps(live)
    const handle = handlerFor(deps)
    expect(dataOf<GetTrophyRoomResponse>(post(handle, 'getTrophyRoom', undefined, {})).entries).toEqual([])
    expect(post(handle, 'closeChampionship', 'token-boss', { championshipId: '2027-03', force: true }).ok).toBe(true)
    const entries = dataOf<GetTrophyRoomResponse>(post(handle, 'getTrophyRoom', undefined, {})).entries
    expect(entries.map((e) => [e.player.playerId, e.gold])).toEqual([['P0004', 1]])
  })
})
