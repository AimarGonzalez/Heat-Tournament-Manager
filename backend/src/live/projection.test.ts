import { describe, expect, it } from 'vitest'
import { toPublicChampionship } from '../competition/service'
import {
  buildDeps,
  championshipDate,
  DEFAULT_POINTS,
  liveWorld,
  LIVE_ID,
  player,
  playerCardRow,
  raceResult,
  seat,
} from '../testing/fixtures'
import { buildLiveChampionship, type LiveInput } from './projection'
import { loadLive } from './service'

const deps = buildDeps(liveWorld)
const championship = liveWorld.championships![0]!

const inputWith = (overrides: Partial<LiveInput> = {}): LiveInput => ({
  championship,
  publicChampionship: toPublicChampionship(deps, championship),
  dates: [championshipDate(LIVE_ID, '2027-02-01')],
  allPlayers: liveWorld.players!,
  registeredPlayers: liveWorld.players!.slice(0, 4),
  assignments: liveWorld.assignments!,
  results: [],
  pointsTable: DEFAULT_POINTS,
  today: '2027-01-10',
  cardCatalog: [],
  playerCards: [],
  validations: [],
  categories: [
    { category: 2, name: 'Baja' },
    { category: 1, name: 'Alta' },
  ],
  ...overrides,
})

describe('buildLiveChampionship', () => {
  it('lists the categories sorted and each registered player category', () => {
    const [p1, p2, p3, p4] = liveWorld.players!
    const live = buildLiveChampionship(
      inputWith({
        registeredPlayers: [
          { ...p1!, category: 2 },
          { ...p2!, category: null },
          p3!,
          p4!,
        ],
      }),
    )
    expect(live.categories).toEqual([
      { category: 1, name: 'Alta' },
      { category: 2, name: 'Baja' },
    ])
    expect(live.playerCategories).toHaveLength(4)
    expect(live.playerCategories.slice(0, 2)).toEqual([
      { playerId: p1!.playerId, category: 2 },
      { playerId: p2!.playerId, category: null },
    ])
    expect(JSON.stringify(live.playerCategories)).not.toContain('@')
  })

  it('seats players at their tables and the rest on the bench', () => {
    const live = buildLiveChampionship(inputWith())
    expect(live.tables.map((t) => [t.tableNumber, t.players.map((p) => p.playerId)])).toEqual([
      [1, ['P0001', 'P0002']],
      [2, ['P0003']],
    ])
    expect(live.bench.map((p) => p.playerId)).toEqual(['P0004'])
    expect([live.raceCount, live.tableCount]).toEqual([3, 2])
  })

  it('puts registered players without an assignment row on the bench', () => {
    const live = buildLiveChampionship(inputWith({ assignments: [] }))
    expect(live.bench).toHaveLength(4)
    expect(live.tables.every((t) => t.players.length === 0)).toBe(true)
  })

  it('shows empty tables when tableCount grows beyond the assigned ones', () => {
    const live = buildLiveChampionship(
      inputWith({ championship: { ...championship, tableCount: 3 } }),
    )
    expect(live.tables.map((t) => t.players.length)).toEqual([2, 1, 0])
  })

  it('computes points, finished races and standings from the results', () => {
    const results = [
      raceResult(LIVE_ID, 1, 'P0001', 1, 2),
      raceResult(LIVE_ID, 1, 'P0002', 1, 1),
      raceResult(LIVE_ID, 1, 'P0003', 2, 1),
      raceResult(LIVE_ID, 2, 'P0001', 1, 1),
    ]
    const live = buildLiveChampionship(inputWith({ results }))
    expect(live.races).toEqual([
      { raceNumber: 1, finished: true },
      { raceNumber: 2, finished: false },
      { raceNumber: 3, finished: false },
    ])
    expect(live.results.map((r) => [r.raceNumber, r.playerId, r.points])).toEqual([
      [1, 'P0002', 9],
      [1, 'P0001', 6],
      [1, 'P0003', 9],
      [2, 'P0001', 9],
    ])
    expect(live.standings.map((s) => [s.player.playerId, s.totalPoints, s.rank])).toEqual([
      ['P0001', 15, 1],
      ['P0002', 9, 2],
      ['P0003', 9, 2],
      ['P0004', 0, 4],
    ])
    expect(live.nextRace).toEqual({
      raceNumber: 2,
      date: expect.objectContaining({ date: '2027-02-01', circuit: 'A' }),
    })
  })

  it('lists every registered player with 0 points before any result, all tied at rank 1', () => {
    const live = buildLiveChampionship(inputWith())
    expect(live.standings.map((s) => [s.player.playerId, s.totalPoints, s.rank])).toEqual([
      ['P0001', 0, 1],
      ['P0002', 0, 1],
      ['P0003', 0, 1],
      ['P0004', 0, 1],
    ])
  })

  it('ranks players without results after those with points, tied among themselves', () => {
    const results = [raceResult(LIVE_ID, 1, 'P0003', 2, 1)]
    const live = buildLiveChampionship(inputWith({ results }))
    expect(live.standings.map((s) => [s.player.playerId, s.totalPoints, s.rank])).toEqual([
      ['P0003', 9, 1],
      ['P0001', 0, 2],
      ['P0002', 0, 2],
      ['P0004', 0, 2],
    ])
  })

  it('breaks a points tie with the position in the last common race', () => {
    const results = [
      raceResult(LIVE_ID, 1, 'P0001', 1, 1),
      raceResult(LIVE_ID, 1, 'P0002', 1, 2),
      raceResult(LIVE_ID, 2, 'P0001', 1, 2),
      raceResult(LIVE_ID, 2, 'P0002', 1, 1),
    ]
    const live = buildLiveChampionship(inputWith({ results }))
    expect(live.standings.map((s) => [s.player.playerId, s.rank])).toEqual([
      ['P0002', 1],
      ['P0001', 2],
      ['P0003', 3],
      ['P0004', 3],
    ])
  })

  it('has no next race when every race is finished', () => {
    const results = [1, 2, 3].flatMap((race) => [
      raceResult(LIVE_ID, race, 'P0001', 1, 1),
      raceResult(LIVE_ID, race, 'P0002', 1, 2),
      raceResult(LIVE_ID, race, 'P0003', 2, 1),
    ])
    const seats = [seat(LIVE_ID, 'P0001', 1), seat(LIVE_ID, 'P0002', 1), seat(LIVE_ID, 'P0003', 2)]
    const live = buildLiveChampionship(
      inputWith({
        results,
        assignments: seats,
        registeredPlayers: liveWorld.players!.slice(0, 3),
      }),
    )
    expect(live.races.every((r) => r.finished)).toBe(true)
    expect(live.nextRace).toBeNull()
  })

  it('reports the author as display name, not as an email or id', () => {
    const results = [
      raceResult(LIVE_ID, 1, 'P0001', 1, 1, { updatedBy: 'P0002' }),
      raceResult(LIVE_ID, 1, 'P0002', 1, 2, { updatedBy: 'P9999' }),
    ]
    const live = buildLiveChampionship(inputWith({ results }))
    expect(live.results.map((r) => r.updatedBy)).toEqual(['Speedy', 'P9999'])
  })

  it('exposes the author player id on results and cards', () => {
    const results = [raceResult(LIVE_ID, 1, 'P0001', 1, 1, { updatedBy: 'P0002' })]
    const playerCards = [playerCardRow(1, 'P0001', 'C1', 'P0002')]
    const live = buildLiveChampionship(inputWith({ results, playerCards }))
    expect(live.results[0]!.updatedById).toBe('P0002')
    expect(live.cards[0]!.updatedById).toBe('P0002')
  })

  it('skips standings of players that no longer exist', () => {
    const results = [raceResult(LIVE_ID, 1, 'P0999', 1, 1)]
    const standings = buildLiveChampionship(inputWith({ results })).standings
    expect(standings.map((s) => s.player.playerId)).not.toContain('P0999')
    expect(standings.every((s) => s.totalPoints === 0 && s.rank === 1)).toBe(true)
  })

  it('does not expose private data', () => {
    const live = buildLiveChampionship(inputWith({ allPlayers: [player(1, { email: 'secret@x.com' })] }))
    expect(JSON.stringify(live)).not.toContain('secret@x.com')
  })
})

describe('loadLive', () => {
  it('reads the store and projects the championship', () => {
    const live = loadLive(buildDeps(liveWorld), championship)
    expect(live.tables[0]!.players).toHaveLength(2)
    expect(live.nextRace?.date?.date).toBe('2027-02-01')
  })
})
