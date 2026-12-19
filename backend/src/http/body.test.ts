import { describe, expect, it } from 'vitest'
import { createEntryPoints, parseBody, type RouteRequest } from './body'

describe('parseBody', () => {
  it('parses action, idToken and payload', () => {
    expect(parseBody('{"action":"register","idToken":"t","payload":{"a":1}}')).toEqual({
      action: 'register',
      idToken: 't',
      payload: { a: 1 },
    })
  })

  it.each([
    ['undefined', undefined],
    ['empty', ''],
    ['bad json', '{nope'],
    ['not an object', '5'],
    ['null', 'null'],
    ['no action', '{"idToken":"t"}'],
    ['non-string action', '{"action":3}'],
    ['non-string token', '{"action":"x","idToken":3}'],
  ])('returns null for %s', (_label, contents) => {
    expect(parseBody(contents)).toBeNull()
  })
})

describe('createEntryPoints', () => {
  const requests: RouteRequest[] = []
  const entry = createEntryPoints((request) => {
    requests.push(request)
    return { ok: true, data: null }
  })

  it('maps GET to a request with only the action', () => {
    entry.doGet({ parameter: { action: 'getHome' } })
    expect(requests.at(-1)).toEqual({ method: 'GET', action: 'getHome' })
  })

  it('treats a GET without parameters as an empty action', () => {
    entry.doGet({})
    expect(requests.at(-1)?.action).toBe('')
  })

  it('maps POST bodies and answers INVALID_INPUT for bad JSON', () => {
    entry.doPost({ postData: { contents: '{"action":"ping"}' } })
    expect(requests.at(-1)).toMatchObject({ method: 'POST', action: 'ping' })
    const bad = entry.doPost({ postData: { contents: '{' } })
    expect(bad.ok === false && bad.error.code).toBe('INVALID_INPUT')
    const missing = entry.doPost({})
    expect(missing.ok === false && missing.error.code).toBe('INVALID_INPUT')
  })
})
