import { createTokenStore } from './tokenStore'

const jwtWithExp = (expSeconds: number): string =>
  `h.${btoa(JSON.stringify({ exp: expSeconds }))}.s`

const memoryStorage = (): Storage => {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, value),
  }
}

describe('token store', () => {
  it('keeps a stored token across store instances', () => {
    const storage = memoryStorage()
    createTokenStore(storage, () => new Date()).set('mock:P1')

    expect(createTokenStore(storage, () => new Date()).get()).toBe('mock:P1')
  })

  it('returns a token that has not expired', () => {
    const now = new Date('2030-01-01T00:00:00Z')
    const store = createTokenStore(memoryStorage(), () => now)
    const token = jwtWithExp(now.getTime() / 1000 + 60)

    store.set(token)

    expect(store.get()).toBe(token)
  })

  it('drops a token once it is expired', () => {
    let now = new Date('2030-01-01T00:00:00Z')
    const storage = memoryStorage()
    const store = createTokenStore(storage, () => now)
    store.set(jwtWithExp(now.getTime() / 1000 + 60))

    now = new Date(now.getTime() + 61_000)

    expect(store.get()).toBeNull()
    expect(storage.getItem('heat.idToken')).toBeNull()
  })

  it('forgets the token on clear', () => {
    const store = createTokenStore(memoryStorage(), () => new Date())
    store.set('mock:P1')

    store.clear()

    expect(store.get()).toBeNull()
  })
})
