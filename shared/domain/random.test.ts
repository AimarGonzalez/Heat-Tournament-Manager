import { describe, expect, it } from 'vitest'
import { shuffle, type Random } from './random'

const seededRandom = (seed: number): Random => {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}


describe('shuffle', () => {
  it('returns a new array with the same elements', () => {
    const items = [1, 2, 3, 4, 5]

    const result = shuffle(items, seededRandom(1))

    expect(result).not.toBe(items)
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5])
  })

  it('does not mutate the input', () => {
    const items = [1, 2, 3, 4, 5]

    shuffle(items, seededRandom(7))

    expect(items).toEqual([1, 2, 3, 4, 5])
  })

  it('is deterministic for the same random source', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8]

    expect(shuffle(items, seededRandom(42))).toEqual(shuffle(items, seededRandom(42)))
  })

  it('can produce different orders with different seeds', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8]
    const orders = new Set([1, 2, 3, 4, 5].map((seed) => shuffle(items, seededRandom(seed)).join()))

    expect(orders.size).toBeGreaterThan(1)
  })

  it('handles empty and single-element arrays', () => {
    expect(shuffle([], seededRandom(1))).toEqual([])
    expect(shuffle(['a'], seededRandom(1))).toEqual(['a'])
  })
})
