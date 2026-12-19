import type {
  CloseChampionshipResponse,
  GetChampionshipResponse,
  GetHistoryResponse,
  GetTrophyRoomResponse,
  LiveChampionship,
} from '@shared/api/contract'
import { describe, expect, it } from 'vitest'
import { errorCodeOf } from '../testing/fixtures'
import {
  BOSS,
  BOSS_PLAYER_ID,
  CHAMPIONSHIP_ID,
  NEXT_CHAMPIONSHIP_ID,
  POSITIONS,
  PLAYER_COUNT,
  RACE_COUNT,
  createApi,
  getHome,
  live,
  playerId,
  playerToken,
  range,
  savePositions,
  setUpChampionship,
  tablePlayers,
  validatorsFor,
  type Api,
} from './harness'

const cardsFor = (n: number, race: number): readonly string[] =>
  n % 2 === 1
    ? race === 3
      ? ['turbo-1', 'tires-1']
      : ['turbo-1']
    : ['brakes-1', 'sponsor-1']

const standingsOf = (l: LiveChampionship | { standings: LiveChampionship['standings'] }) =>
  l.standings.map((s) => [s.player.playerId, s.totalPoints, s.rank])

const enterResultsAndCards = (api: Api): void => {
  range(RACE_COUNT).forEach((race) => {
    [1, 2].forEach((table) => {
      const author = tablePlayers(table)[0] ?? 0
      api.data('saveRaceResults', playerToken(author), {
        championshipId: CHAMPIONSHIP_ID,
        raceNumber: race,
        tableNumber: table,
        positions: tablePlayers(table).map((n) => ({ playerId: playerId(n), position: POSITIONS[race]?.[n] })),
      })
      tablePlayers(table).forEach((n) => {
        api.data('saveRaceCards', playerToken(author), {
          championshipId: CHAMPIONSHIP_ID,
          raceNumber: race,
          playerId: playerId(n),
          cardIds: cardsFor(n, race),
        })
      })
    })
  })
}

const validatePosition = (api: Api, race: number, table: number, subject: number, which: 0 | 1) =>
  api.call('validate', playerToken(validatorsFor(table, subject)[which] ?? 0), {
    championshipId: CHAMPIONSHIP_ID,
    raceNumber: race,
    playerId: playerId(subject),
    kind: 'position',
  })

// Validates every position except the very last validation, which the caller does to flip participantCanClose.
const validateAllButLast = (api: Api, alreadyDone: (race: number, subject: number) => boolean = () => false): { race: number; table: number; subject: number } => {
  const last = { race: RACE_COUNT, table: 2, subject: 8 }
  range(RACE_COUNT).forEach((race) =>
    [1, 2].forEach((table) =>
      tablePlayers(table).forEach((subject) =>
        ([0, 1] as const).forEach((which) => {
          const isLast = race === last.race && table === last.table && subject === last.subject && which === 1
          if (!isLast && !alreadyDone(race, subject)) api.data('validate', playerToken(validatorsFor(table, subject)[which] ?? 0), {
            championshipId: CHAMPIONSHIP_ID,
            raceNumber: race,
            playerId: playerId(subject),
            kind: 'position',
          })
        }),
      ),
    ),
  )
  return last
}

const FIRST_PODIUM = { gold: ['P0001'], silver: ['P0005'], bronze: ['P0006'] }
const ids = (players: readonly { playerId: string }[]) => players.map((p) => p.playerId)

type Played = { readonly api: Api; readonly closed: CloseChampionshipResponse }

const playWholeChampionship = (): Played => {
  const api = createApi()
  setUpChampionship(api, RACE_COUNT)
  enterResultsAndCards(api)
  const last = validateAllButLast(api)
  expect(live(getHome(api)).closing.participantCanClose).toBe(false)
  validatePosition(api, last.race, last.table, last.subject, 1)
  const closed = api.data<CloseChampionshipResponse>('closeChampionship', playerToken(3), {
    championshipId: CHAMPIONSHIP_ID,
    force: false,
  })
  return { api, closed }
}

describe('integration: full championship through the request handler', () => {
  it('registers, seats, scores, validates, closes and corrects a championship', () => {
    const api = createApi()

    // INS: nothing live yet, the upcoming championship is the home one
    const before = getHome(api)
    expect(before.championship?.championshipId).toBe(CHAMPIONSHIP_ID)
    expect(before.live).toBeNull()

    setUpChampionship(api, RACE_COUNT)

    const afterSetup = getHome(api)
    const seated = live(afterSetup)
    expect(seated.raceCount).toBe(3)
    expect(seated.tableCount).toBe(2)
    expect(seated.bench).toEqual([])
    expect(seated.tables.map((t) => ids(t.players))).toEqual([
      ['P0001', 'P0002', 'P0003', 'P0004'],
      ['P0005', 'P0006', 'P0007', 'P0008'],
    ])
    expect(seated.closing.participantCanClose).toBe(false)
    expect(seated.closing.missingResults).toHaveLength(PLAYER_COUNT * RACE_COUNT)

    // RES: a seated player of each table enters positions; other tables are off limits (RES-01)
    expect(
      errorCodeOf(
        savePositions(api, playerToken(5), 1, 1, { 1: 1, 2: 2, 3: 3, 4: 4 }),
      ),
    ).toBe('FORBIDDEN')

    // PTS-01: after race 1, 9/6/4/3 per table position
    savePositions(api, playerToken(1), 1, 1, POSITIONS[1]!)
    savePositions(api, playerToken(5), 1, 2, POSITIONS[1]!)
    const race1 = live(getHome(api))
    expect(standingsOf(race1)).toEqual([
      ['P0002', 9, 1],
      ['P0005', 9, 1],
      ['P0001', 6, 3],
      ['P0006', 6, 3],
      ['P0003', 4, 5],
      ['P0007', 4, 5],
      ['P0004', 3, 7],
      ['P0008', 3, 7],
    ])
    expect(race1.races.map((r) => r.finished)).toEqual([true, false, false])

    // the remaining races and every player's cards
    enterResultsAndCards(api)
    const played = live(getHome(api))
    expect(played.races.map((r) => r.finished)).toEqual([true, true, true])
    expect(played.closing.missingResults).toEqual([])
    expect(played.closing.unvalidatedPositions).toHaveLength(PLAYER_COUNT * RACE_COUNT)
    expect(played.closing.participantCanClose).toBe(false)
    expect(standingsOf(played)).toEqual([
      ['P0001', 24, 1],
      ['P0005', 24, 2],
      ['P0006', 21, 3],
      ['P0002', 21, 4],
      ['P0003', 12, 5],
      ['P0007', 12, 5],
      ['P0004', 9, 7],
      ['P0008', 9, 7],
    ])
    expect(played.currentCards.find((c) => c.playerId === 'P0001')?.cardIds).toEqual(['turbo-1', 'tires-1'])
    expect(played.currentCards.find((c) => c.playerId === 'P0002')?.cardIds).toEqual(['brakes-1', 'sponsor-1'])

    // VAL-05: cards validation does not gate closing, VAL-03 needs 2 distinct validators
    const cardValidation = (validator: number) =>
      api.data<{ live: LiveChampionship }>('validate', playerToken(validator), {
        championshipId: CHAMPIONSHIP_ID,
        raceNumber: 1,
        playerId: playerId(2),
        kind: 'cards',
      })
    expect(live(cardValidation(3)).cards.find((c) => c.raceNumber === 1 && c.playerId === 'P0002')?.isValidated).toBe(false)
    expect(live(cardValidation(4)).cards.find((c) => c.raceNumber === 1 && c.playerId === 'P0002')?.isValidated).toBe(true)
    expect(live(getHome(api)).closing.participantCanClose).toBe(false)

    // VAL-01: the author and the subject cannot validate; VAL-03: one validation is not enough
    const author = playerToken(1)
    expect(
      errorCodeOf(
        api.call('validate', author, { championshipId: CHAMPIONSHIP_ID, raceNumber: 1, playerId: playerId(2), kind: 'position' }),
      ),
    ).toBe('FORBIDDEN')
    validatePosition(api, 1, 1, 2, 0)
    const oneValidation = live(getHome(api)).results.find((r) => r.raceNumber === 1 && r.playerId === 'P0002')
    expect(oneValidation?.validatorIds).toEqual(['P0003'])
    expect(oneValidation?.isValidated).toBe(false)

    // CAMP-08: a participant may close only when every position has 2 validations
    const closeAttempt = () =>
      api.call('closeChampionship', playerToken(3), { championshipId: CHAMPIONSHIP_ID, force: false })
    expect(errorCodeOf(closeAttempt())).toBe('FORBIDDEN')
    validatePosition(api, 1, 1, 2, 1)
    const last = validateAllButLast(api, (race, subject) => race === 1 && subject === 2)
    expect(errorCodeOf(closeAttempt())).toBe('FORBIDDEN')
    expect(live(getHome(api)).closing.unvalidatedPositions).toEqual([
      { raceNumber: last.race, playerId: playerId(last.subject) },
    ])
    validatePosition(api, last.race, last.table, last.subject, 1)
    expect(live(getHome(api)).closing.participantCanClose).toBe(true)

    // PUB-08: still live, with the final standings, until it is closed
    expect(getHome(api).live?.status).toBe('in_progress')
    expect(getHome(api).lastFinished).toBeNull()

    // CAMP-08/09: a participant closes it, not forced
    const closed = api.data<CloseChampionshipResponse>('closeChampionship', playerToken(3), {
      championshipId: CHAMPIONSHIP_ID,
      force: false,
    })
    expect(closed.finished.forcedClose).toBe(false)
    expect(closed.finished.status).toBe('closed')
    expect(standingsOf(closed.finished)).toEqual(standingsOf(played))

    // PUB-09 + TRO-02/05: podium with ties broken by the last race position
    const home = getHome(api)
    expect(home.live).toBeNull()
    expect(home.championship?.championshipId).toBe(NEXT_CHAMPIONSHIP_ID)
    expect(home.lastFinished?.championshipId).toBe(CHAMPIONSHIP_ID)
    expect({
      gold: ids(home.lastFinished?.podium.gold ?? []),
      silver: ids(home.lastFinished?.podium.silver ?? []),
      bronze: ids(home.lastFinished?.podium.bronze ?? []),
    }).toEqual(FIRST_PODIUM)

    const room = api.data<GetTrophyRoomResponse>('getTrophyRoom')
    expect(room.season?.seasonId).toBe('2027')
    expect(room.entries.map((e) => [e.player.playerId, e.gold, e.silver, e.bronze, e.seasonPoints])).toEqual([
      ['P0001', 1, 0, 0, 24],
      ['P0005', 0, 1, 0, 24],
      ['P0006', 0, 0, 1, 21],
      ['P0002', 0, 0, 0, 21],
      ['P0003', 0, 0, 0, 12],
      ['P0007', 0, 0, 0, 12],
      ['P0004', 0, 0, 0, 9],
      ['P0008', 0, 0, 0, 9],
    ])

    const history = api.data<GetHistoryResponse>('getHistory')
    expect(history.championships).toHaveLength(1)
    expect(history.championships[0]?.championshipId).toBe(CHAMPIONSHIP_ID)
    expect(ids(history.championships[0]?.podium.gold ?? [])).toEqual(['P0001'])

    // CAMP-10: a participant cannot touch a closed championship, an admin can
    expect(
      errorCodeOf(savePositions(api, playerToken(1), 3, 1, { 1: 2, 2: 1, 3: 3, 4: 4 })),
    ).toBe('CONFLICT')
    const edited = savePositions(api, BOSS, 3, 1, { 1: 2, 2: 1, 3: 3, 4: 4 })
    expect(edited.ok).toBe(true)

    const correctedChampionship = api.data<GetChampionshipResponse>('getChampionship', undefined, {
      championshipId: CHAMPIONSHIP_ID,
    })
    expect(standingsOf(correctedChampionship.finished)).toEqual([
      ['P0002', 24, 1],
      ['P0005', 24, 2],
      ['P0006', 21, 3],
      ['P0001', 21, 4],
      ['P0003', 12, 5],
      ['P0007', 12, 5],
      ['P0004', 9, 7],
      ['P0008', 9, 7],
    ])
    const after = getHome(api).lastFinished
    expect({
      gold: ids(after?.podium.gold ?? []),
      silver: ids(after?.podium.silver ?? []),
      bronze: ids(after?.podium.bronze ?? []),
    }).toEqual({ gold: ['P0002'], silver: ['P0005'], bronze: ['P0006'] })
    expect(ids(api.data<GetHistoryResponse>('getHistory').championships[0]?.podium.gold ?? [])).toEqual(['P0002'])
    expect(
      api
        .data<GetTrophyRoomResponse>('getTrophyRoom')
        .entries.map((e) => [e.player.playerId, e.gold, e.silver, e.bronze, e.seasonPoints])
        .slice(0, 4),
    ).toEqual([
      ['P0002', 1, 0, 0, 24],
      ['P0005', 0, 1, 0, 24],
      ['P0006', 0, 0, 1, 21],
      ['P0001', 0, 0, 0, 21],
    ])

    // the correction is audited with who and what changed
    const resultChanges = api
      .changeLog()
      .filter((c) => c.entity === 'Result' && c.actorId === BOSS_PLAYER_ID)
      .map((c) => [c.oldValue, c.newValue])
    expect(resultChanges).toEqual([
      ['1', '2'],
      ['2', '1'],
    ])
    const closedResults = api.data<GetChampionshipResponse>('getChampionship', undefined, {
      championshipId: CHAMPIONSHIP_ID,
    })
    expect(closedResults.finished.forcedClose).toBe(false)
  })

  it('closes with a forced admin close when results are missing', () => {
    const api = createApi()
    setUpChampionship(api, 2)
    savePositions(api, playerToken(1), 1, 1, POSITIONS[1]!)
    const close = (token: string, force: boolean) =>
      api.call('closeChampionship', token, { championshipId: CHAMPIONSHIP_ID, force })

    const status = live(getHome(api)).closing
    expect(status.participantCanClose).toBe(false)
    expect(status.missingResults).toHaveLength(PLAYER_COUNT * 2 - 4)

    expect(errorCodeOf(close(playerToken(1), true))).toBe('FORBIDDEN')
    expect(errorCodeOf(close(BOSS, false))).toBe('CONFLICT')
    expect(getHome(api).live?.status).toBe('in_progress')

    const forced = api.data<CloseChampionshipResponse>('closeChampionship', BOSS, {
      championshipId: CHAMPIONSHIP_ID,
      force: true,
    })
    expect(forced.finished.forcedClose).toBe(true)
    expect(forced.finished.podium.gold.map((p) => p.playerId)).toEqual(['P0002'])
    expect(api.data<GetChampionshipResponse>('getChampionship', undefined, { championshipId: CHAMPIONSHIP_ID }).finished.forcedClose).toBe(true)
    expect(
      api.changeLog().some((c) => c.entity === 'Championship' && c.newValue.includes('"forcedClose":true')),
    ).toBe(true)
    expect(errorCodeOf(close(BOSS, true))).toBe('CONFLICT')
  })

  it('keeps every public response free of emails and payment data', () => {
    const { api } = playWholeChampionship()
    api.data('getHistory')
    api.data('getTrophyRoom')
    const serialized = JSON.stringify(api.publicResponses())
    expect(serialized.length).toBeGreaterThan(10_000)
    expect(serialized).not.toMatch(/@/)
    expect(serialized).not.toMatch(/player\d@|boss@/i)
    expect(serialized).not.toMatch(/"(email|paid|paidAt|payment|payments)"/i)
  })

  it('rejects admin actions from participants and anonymous callers', () => {
    const api = createApi()
    setUpChampionship(api, RACE_COUNT)
    expect(errorCodeOf(api.call('setTableCount', playerToken(1), { championshipId: CHAMPIONSHIP_ID, tableCount: 3 }))).toBe('FORBIDDEN')
    expect(errorCodeOf(api.call('assignTables', undefined, { championshipId: CHAMPIONSHIP_ID, mode: 'random' }))).toBe('UNAUTHENTICATED')
    expect(errorCodeOf(api.call('saveRaceResults', undefined, {}))).toBe('UNAUTHENTICATED')
  })
})
