import { describe, expect, it } from 'vitest'
import { createMemoryCache } from '../cache/memoryCache'
import { createTokenVerifier, identityFromTokenInfo } from './tokenVerifier'

const valid = {
  aud: 'client-id',
  iss: 'https://accounts.google.com',
  email: 'a@x.com',
  email_verified: 'true',
  exp: '2000',
  name: 'Ann',
}

describe('identityFromTokenInfo', () => {
  it('accepts a valid token', () => {
    expect(identityFromTokenInfo(valid, 'client-id', 1000)).toEqual({
      email: 'a@x.com',
      name: 'Ann',
      exp: 2000,
    })
  })

  it('accepts the issuer without scheme', () => {
    expect(identityFromTokenInfo({ ...valid, iss: 'accounts.google.com' }, 'client-id', 1000)).not.toBeNull()
  })

  it.each([
    ['wrong issuer', { ...valid, iss: 'https://evil.example.com' }],
    ['missing issuer', { ...valid, iss: undefined }],
    ['wrong audience', { ...valid, aud: 'other' }],
    ['unverified email', { ...valid, email_verified: 'false' }],
    ['expired', { ...valid, exp: '1000' }],
    ['no email', { ...valid, email: undefined }],
    ['garbage', 'nope'],
  ])('rejects %s', (_label, info) => {
    expect(identityFromTokenInfo(info, 'client-id', 1000)).toBeNull()
  })
})

describe('createTokenVerifier', () => {
  const setup = (response: unknown, nowSeconds = 1000) => {
    const urls: string[] = []
    const cache = createMemoryCache(() => nowSeconds * 1000)
    const verify = createTokenVerifier({
      fetchJson: (url) => {
        urls.push(url)
        if (response instanceof Error) throw response
        return response
      },
      cache,
      hash: (v) => `h(${v})`,
      clientId: 'client-id',
      nowSeconds: () => nowSeconds,
    })
    return { verify, urls }
  }

  it('verifies via tokeninfo with the encoded token and caches the result', () => {
    const { verify, urls } = setup(valid)
    expect(verify('a b')?.email).toBe('a@x.com')
    expect(verify('a b')?.email).toBe('a@x.com')
    expect(urls).toEqual(['https://oauth2.googleapis.com/tokeninfo?id_token=a%20b'])
  })

  it('does not cache failures and returns null when the fetch throws', () => {
    const { verify, urls } = setup(new Error('network'))
    expect(verify('t')).toBeNull()
    expect(verify('t')).toBeNull()
    expect(urls).toHaveLength(2)
  })

  it('rejects an empty token without fetching', () => {
    const { verify, urls } = setup(valid)
    expect(verify('')).toBeNull()
    expect(urls).toHaveLength(0)
  })
})
