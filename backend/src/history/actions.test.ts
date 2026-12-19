import { describe, expect, it } from 'vitest'
import type { GetChampionshipResponse, GetHistoryResponse, GetTrophyRoomResponse } from '@shared/api/contract'
import {
  buildDeps,
  championship,
  dataOf,
  errorCodeOf,
  get,
  handlerFor,
  liveWorld,
  LIVE_ID,
  player,
  post,
  raceResult,
  seat,
  type World,
} from '../testing/fixtures'

const closed = (id: string, seasonId: string, closedAt: string) =>
  championship(id, { seasonId, status: 'closed', raceCount: 1, tableCount: 1, closedAt })

// c1 (2027) and c2 (2027, closed later), c0 (2026); 2027-03 is in progress.
const world: World = {
  ...liveWorld,
  players: [1, 2, 3, 4, 5].map((n) => player(n, { email: n === 5 ? 'boss@example.com' : `secret${n}@example.com` })),
  seasons: [
    { seasonId: '2026', name: 'Season 2026', isCurrent: false },
    { seasonId: '2027', name: 'Season 2027', isCurrent: true },
  ],
  championships: [
    closed('2027-01', '2027', '2027-01-05T00:00:00.000Z'),
    closed('2027-02', '2027', '2027-01-08T00:00:00.000Z'),
    closed('2026-01', '2026', '2026-12-01T00:00:00.000Z'),
    championship('2027-03', { seasonId: '2027', status: 'in_progress' }),
  ],
  registrations: [],
  assignments: [],
  results: [
    raceResult('2027-01', 1, 'P0001', 1, 1),
    raceResult('2027-01', 1, 'P0002', 1, 2),
    raceResult('2027-02', 1, 'P0002', 1, 1),
    raceResult('2027-02', 1, 'P0001', 1, 2),
    raceResult('2026-01', 1, 'P0003', 1, 1),
    raceResult('2027-03', 1, 'P0004', 1, 1),
  ],
}

const history = (payload?: object, w: World = world) =>
  dataOf<GetHistoryResponse>(post(handlerFor(buildDeps(w)), 'getHistory', undefined, payload)).championships

describe('getHistory', () => {
  it('lists closed championships newest first, never the open ones', () => {
    expect(history().map((c) => c.championshipId)).toEqual(['2027-02', '2027-01', '2026-01'])
  })

  it('filters by season', () => {
    expect(history({ seasonId: '2027' }).map((c) => c.championshipId)).toEqual(['2027-02', '2027-01'])
    expect(history({ seasonId: 'nope' })).toEqual([])
  })

  it('includes the podium of each championship', () => {
    const second = history({ seasonId: '2027' })[0]
    expect(second?.podium.gold.map((p) => p.playerId)).toEqual(['P0002'])
    expect(second?.podium.silver.map((p) => p.playerId)).toEqual(['P0001'])
  })

  it('is public and exposes no emails', () => {
    const handle = handlerFor(buildDeps(world))
    const response = get(handle, 'getHistory')
    expect(response.ok).toBe(true)
    expect(JSON.stringify(response)).not.toContain('@example.com')
  })
})

describe('getChampionship', () => {
  const fetch = (championshipId: string, w: World = world) =>
    post(handlerFor(buildDeps(w)), 'getChampionship', undefined, { championshipId })

  it('returns standings and podium of a closed championship', () => {
    const { finished } = dataOf<GetChampionshipResponse>(fetch('2027-01'))
    expect(finished.status).toBe('closed')
    expect(finished.podium.gold.map((p) => p.playerId)).toEqual(['P0001'])
    expect(finished.standings.map((s) => s.player.playerId)).toEqual(['P0001', 'P0002'])
  })

  it('answers NOT_FOUND for an unknown or not closed championship', () => {
    expect(errorCodeOf(fetch('nope'))).toBe('NOT_FOUND')
    expect(errorCodeOf(fetch('2027-03'))).toBe('NOT_FOUND')
  })

  it('requires the championship id', () => {
    expect(errorCodeOf(post(handlerFor(buildDeps(world)), 'getChampionship', undefined, {}))).toBe('INVALID_INPUT')
  })

  it('exposes no emails', () => {
    expect(JSON.stringify(fetch('2027-01'))).not.toContain('@example.com')
  })
})

describe('admin corrections of a closed championship (CAMP-10)', () => {
  const closedWorld: World = {
    ...world,
    registrations: ['P0001', 'P0002'].map((id) => ({
      championshipId: '2027-01',
      playerId: id,
      registeredAt: '2027-01-02T00:00:00.000Z',
      source: 'web',
      paid: true,
      paidAt: null,
    })),
    assignments: [seat('2027-01', 'P0001', 1), seat('2027-01', 'P0002', 1)],
  }
  const swap = {
    championshipId: '2027-01',
    raceNumber: 1,
    tableNumber: 1,
    positions: [
      { playerId: 'P0001', position: 2 },
      { playerId: 'P0002', position: 1 },
    ],
  }

  it('changes the podium, the championship page, the history and the trophy room', () => {
    const deps = buildDeps(closedWorld)
    const handle = handlerFor(deps)
    expect(dataOf<GetChampionshipResponse>(post(handle, 'getChampionship', undefined, { championshipId: '2027-01' })).finished.podium.gold[0]?.playerId).toBe('P0001')
    post(handle, 'getHistory')
    post(handle, 'getTrophyRoom', undefined, { seasonId: '2027' })

    expect(post(handle, 'saveRaceResults', 'token-boss', swap).ok).toBe(true)

    const after = dataOf<GetChampionshipResponse>(post(handle, 'getChampionship', undefined, { championshipId: '2027-01' }))
    const finished = after.finished
    expect(after.detail.results.find((r) => r.playerId === 'P0002')?.position).toBe(1)
    expect(finished.podium.gold.map((p) => p.playerId)).toEqual(['P0002'])
    const entry = dataOf<GetHistoryResponse>(post(handle, 'getHistory')).championships.find((c) => c.championshipId === '2027-01')
    expect(entry?.podium.gold.map((p) => p.playerId)).toEqual(['P0002'])
    const room = dataOf<GetTrophyRoomResponse>(post(handle, 'getTrophyRoom', undefined, { seasonId: '2027' }))
    expect(room.entries.find((e) => e.player.playerId === 'P0002')?.gold).toBe(2)
  })

  it('returns tables, results and public data of the closed championship as detail', () => {
    const { detail } = dataOf<GetChampionshipResponse>(
      post(handlerFor(buildDeps(closedWorld)), 'getChampionship', undefined, { championshipId: '2027-01' }),
    )
    expect(detail.championshipId).toBe('2027-01')
    expect(detail.tables).toHaveLength(1)
    expect(detail.tables[0]?.players.map((p) => p.playerId).sort()).toEqual(['P0001', 'P0002'])
    expect(detail.results.map((r) => [r.playerId, r.position])).toEqual([
      ['P0001', 1],
      ['P0002', 2],
    ])
    expect(JSON.stringify(detail)).not.toMatch(/@example\.com|paid/)
  })

  it('does not let a participant edit a closed championship', () => {
    const deps = buildDeps(closedWorld)
    expect(errorCodeOf(post(handlerFor(deps), 'saveRaceResults', 'token-p1', swap))).toBe('CONFLICT')
  })

  it('lets an admin save cards of a seated player of a closed championship but not a participant', () => {
    const world2: World = { ...closedWorld, cards: [{ cardId: 'turbo-1', type: 'upgrade', name: 'Turbo', active: true }] }
    const body = { championshipId: '2027-01', raceNumber: 1, playerId: 'P0001', cardIds: ['turbo-1'] }
    expect(post(handlerFor(buildDeps(world2)), 'saveRaceCards', 'token-boss', body).ok).toBe(true)
    expect(errorCodeOf(post(handlerFor(buildDeps(world2)), 'saveRaceCards', 'token-p1', body))).toBe('CONFLICT')
  })

  it('rejects positions of players not seated at that table', () => {
    const bad = { ...swap, positions: [{ playerId: 'P0003', position: 1 }] }
    expect(errorCodeOf(post(handlerFor(buildDeps(closedWorld)), 'saveRaceResults', 'token-boss', bad))).toBe('INVALID_INPUT')
  })

  it('still rejects a championship that is not started', () => {
    const open: World = { ...closedWorld, championships: [championship(LIVE_ID, { status: 'published' })] }
    const body = { ...swap, championshipId: LIVE_ID }
    expect(errorCodeOf(post(handlerFor(buildDeps(open)), 'saveRaceResults', 'token-boss', body))).toBe('CONFLICT')
  })
})
