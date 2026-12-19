import { describe, expect, it } from 'vitest'
import { createMemoryAvatarStore } from './store'

describe('createMemoryAvatarStore', () => {
  it('returns a data URL and keeps the file', () => {
    const store = createMemoryAvatarStore()
    expect(store.save('P0001.png', 'image/png', 'AAAA').url).toBe('data:image/png;base64,AAAA')
    expect(store.fileNames()).toEqual(['P0001.png'])
  })

  it('removes only the files with the prefix', () => {
    const store = createMemoryAvatarStore()
    store.save('P0001.png', 'image/png', 'AAAA')
    store.save('P00010.png', 'image/png', 'AAAA')
    store.removeAll('P0001.')
    expect(store.fileNames()).toEqual(['P00010.png'])
  })

  it('keeps the excepted file even when it has the same name as an old one', () => {
    const store = createMemoryAvatarStore()
    store.save('P0001.png', 'image/png', 'AAAA')
    const fresh = store.save('P0001.png', 'image/png', 'BBBB')
    store.removeAll('P0001.', fresh.id)
    expect(store.fileNames()).toEqual(['P0001.png'])
  })
})
