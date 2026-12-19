import { describe, expect, it } from 'vitest'
import { createMemoryStore } from './memoryStore'
import { defineTable } from './table'

type Item = { id: string; value: number }
const items = defineTable<Item>('Items', { id: 'text', value: 'int' })

describe('createMemoryStore', () => {
  it('reads an unknown table as empty', () => {
    expect(createMemoryStore().readAll(items)).toEqual([])
  })

  it('appends rows and returns them without exposing internal state', () => {
    const store = createMemoryStore()
    store.append(items, { id: 'a', value: 1 })
    const rows = store.readAll(items) as Item[]
    rows[0]!.value = 99
    expect(store.readAll(items)).toEqual([{ id: 'a', value: 1 }])
  })

  it('updates only matching rows and reports how many', () => {
    const store = createMemoryStore({ Items: [{ id: 'a', value: 1 }, { id: 'b', value: 2 }] })
    expect(store.update(items, (r) => r.id === 'b', { value: 5 })).toBe(1)
    expect(store.readAll(items)).toEqual([{ id: 'a', value: 1 }, { id: 'b', value: 5 }])
  })

  it('removes only matching rows and reports how many', () => {
    const store = createMemoryStore({ Items: [{ id: 'a', value: 1 }, { id: 'b', value: 2 }] })
    expect(store.remove(items, (r) => r.id === 'a')).toBe(1)
    expect(store.readAll(items)).toEqual([{ id: 'b', value: 2 }])
    expect(store.remove(items, () => false)).toBe(0)
  })

  it('runs locked actions and returns their result', () => {
    expect(createMemoryStore().withLock(() => 42)).toBe(42)
  })
})
