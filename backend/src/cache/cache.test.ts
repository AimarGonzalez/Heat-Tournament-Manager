import { describe, expect, it } from 'vitest'
import { cached, invalidate } from './cache'
import { createMemoryCache } from './memoryCache'

describe('cached', () => {
  it('computes once within the ttl and again after it expires', () => {
    let now = 0
    const cache = createMemoryCache(() => now)
    let computed = 0
    const compute = () => ({ n: ++computed })
    expect(cached(cache, 'k', 60, compute)).toEqual({ n: 1 })
    now = 59_000
    expect(cached(cache, 'k', 60, compute)).toEqual({ n: 1 })
    now = 60_000
    expect(cached(cache, 'k', 60, compute)).toEqual({ n: 2 })
  })

  it('recomputes after the key is invalidated', () => {
    const cache = createMemoryCache(() => 0)
    let computed = 0
    cached(cache, 'k', 60, () => ++computed)
    invalidate(cache, ['k'])
    expect(cached(cache, 'k', 60, () => ++computed)).toBe(2)
  })
})
