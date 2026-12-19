import { describe, expect, it } from 'vitest'
import { handleRequest } from './router'

describe('handleRequest', () => {
  it('answers ping with status ok', () => {
    expect(handleRequest('ping')).toEqual({ ok: true, data: { status: 'ok' } })
  })

  it('answers NOT_FOUND for an unknown action', () => {
    const response = handleRequest('nope')
    expect(response.ok).toBe(false)
    if (!response.ok) expect(response.error.code).toBe('NOT_FOUND')
  })
})
