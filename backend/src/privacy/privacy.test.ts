import { describe, expect, it } from 'vitest'
import {
  buildDeps,
  championship,
  championshipDate,
  defaultWorld,
  get,
  handlerFor,
  player,
  post,
  registration,
} from '../testing/fixtures'
import { toPrivatePlayer, toPublicPlayer } from './projections'

const keysDeep = (value: unknown): string[] =>
  typeof value !== 'object' || value === null
    ? []
    : Object.entries(value).flatMap(([key, v]) => [key, ...keysDeep(v)])

describe('projections', () => {
  const p = player(1, { alias: ' Flash ', category: 2 })

  it('toPublicPlayer exposes only public fields and the display name', () => {
    expect(toPublicPlayer(p)).toEqual({
      playerId: 'P0001',
      name: 'Player 1',
      alias: ' Flash ',
      displayName: 'Flash',
      avatarUrl: '',
    })
  })

  it('toPrivatePlayer adds email and category', () => {
    expect(toPrivatePlayer(p)).toMatchObject({ email: 'player1@example.com', category: 2 })
  })
})

describe('public actions never leak private data', () => {
  const players = [1, 2, 3, 4].map((n) => player(n))
  const world = {
    ...defaultWorld,
    players,
    championships: [championship('2027-01'), championship('2027-02')],
    dates: [championshipDate('2027-01', '2027-02-01'), championshipDate('2027-02', '2027-03-01')],
    registrations: players.map((pl) => registration('2027-01', pl.playerId, { paid: true })),
  }
  const handle = handlerFor(buildDeps(world))

  it.each([
    ['getHome over GET', () => get(handle, 'getHome')],
    ['getHome over POST with a user token', () => post(handle, 'getHome', 'token-p1')],
    ['getHome over POST with an admin token', () => post(handle, 'getHome', 'token-boss')],
    ['ping', () => get(handle, 'ping')],
  ])('%s contains no email address, paid or registration metadata', (_label, run) => {
    const json = JSON.stringify(run())
    players.forEach((pl) => expect(json).not.toContain(pl.email))
    expect(json).not.toContain('boss@example.com')
    expect(json).not.toContain('@example.com')
    const keys = keysDeep(JSON.parse(json))
    expect(keys).not.toContain('paid')
    expect(keys).not.toContain('paidAt')
    expect(keys).not.toContain('email')
    expect(keys).not.toContain('registeredAt')
    expect(keys).not.toContain('createdAt')
  })

  it('the cached copy of getHome is also clean', () => {
    get(handle, 'getHome')
    expect(JSON.stringify(get(handle, 'getHome'))).not.toContain('@example.com')
  })
})
