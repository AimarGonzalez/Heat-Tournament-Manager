import { isExpired } from './jwt'

export type TokenStore = {
  readonly get: () => string | null
  readonly set: (token: string) => void
  readonly clear: () => void
}

const KEY = 'heat.idToken'

export const createTokenStore = (storage: Storage, now: () => Date): TokenStore => {
  let memory: string | null = storage.getItem(KEY)

  const clear = () => {
    memory = null
    storage.removeItem(KEY)
  }

  return {
    get: () => {
      if (memory !== null && isExpired(memory, now().getTime())) clear()
      return memory
    },
    set: (token) => {
      memory = token
      storage.setItem(KEY, token)
    },
    clear,
  }
}
