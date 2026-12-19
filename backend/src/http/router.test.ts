import { describe, expect, it } from 'vitest'
import { buildDeps, defaultWorld, errorCodeOf, get, handlerFor, post } from '../testing/fixtures'

describe('router', () => {
  it('answers ping publicly', () => {
    expect(get(handlerFor(buildDeps()), 'ping')).toEqual({ ok: true, data: { status: 'ok' } })
  })

  it('answers NOT_FOUND for an unknown action', () => {
    expect(errorCodeOf(get(handlerFor(buildDeps()), 'nope'))).toBe('NOT_FOUND')
  })

  it.each(['getSession', 'updateProfile', 'uploadAvatar', 'removeAvatar', 'register', 'getMyRegistration'])(
    'requires login for %s, also over GET',
    (action) => {
      const handle = handlerFor(buildDeps())
      expect(errorCodeOf(get(handle, action))).toBe('UNAUTHENTICATED')
      expect(errorCodeOf(post(handle, action))).toBe('UNAUTHENTICATED')
      expect(errorCodeOf(post(handle, action, 'bad-token'))).toBe('UNAUTHENTICATED')
    },
  )

  it('ignores an invalid token on public actions in production', () => {
    expect(post(handlerFor(buildDeps()), 'getHome', 'bad-token').ok).toBe(true)
  })

  it('turns unexpected exceptions into INTERNAL without leaking details', () => {
    const errors: unknown[] = []
    const deps = {
      ...buildDeps(),
      logError: (e: unknown) => errors.push(e),
      clock: () => {
        throw new Error('secret stack detail')
      },
    }
    const response = get(handlerFor(deps), 'getHome')
    expect(response).toEqual({ ok: false, error: { code: 'INTERNAL', message: 'Error interno' } })
    expect(errors).toHaveLength(1)
  })
})

describe('router in the test environment', () => {
  const test = () => handlerFor(buildDeps(defaultWorld, { environment: 'test' }))

  it('keeps ping public', () => {
    expect(get(test(), 'ping').ok).toBe(true)
  })

  it('rejects anonymous getHome, over GET and POST', () => {
    expect(errorCodeOf(get(test(), 'getHome'))).toBe('UNAUTHENTICATED')
    expect(errorCodeOf(post(test(), 'getHome'))).toBe('UNAUTHENTICATED')
  })

  it('rejects non-admin users on every action', () => {
    const handle = test()
    expect(errorCodeOf(post(handle, 'getHome', 'token-p1'))).toBe('FORBIDDEN')
    expect(errorCodeOf(post(handle, 'getSession', 'token-p1'))).toBe('FORBIDDEN')
    expect(errorCodeOf(post(handle, 'register', 'token-p1', { championshipId: '2027-01' }))).toBe(
      'FORBIDDEN',
    )
  })

  it('lets an admin (email match ignores case) use every action and reports the environment', () => {
    const handle = test()
    expect(post(handle, 'getHome', 'token-boss').ok).toBe(true)
    const session = post(handle, 'getSession', 'token-boss')
    expect(session).toMatchObject({ ok: true, data: { isAdmin: true, environment: 'test' } })
  })
})

describe('router in an open test environment (mock mode)', () => {
  const open = () => {
    const deps = buildDeps(defaultWorld, { environment: 'test' })
    return handlerFor({ ...deps, config: { ...deps.config, openTestEnvironment: true } })
  }

  it('rejects anonymous getHome when the test environment is not open', () => {
    const handle = handlerFor(buildDeps(defaultWorld, { environment: 'test' }))
    expect(errorCodeOf(get(handle, 'getHome'))).toBe('UNAUTHENTICATED')
  })

  it('serves anonymous getHome and non-admin users', () => {
    const handle = open()
    expect(get(handle, 'getHome').ok).toBe(true)
    expect(post(handle, 'getSession', 'token-p1').ok).toBe(true)
  })
})
