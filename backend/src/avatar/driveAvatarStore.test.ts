import { afterEach, describe, expect, it, vi } from 'vitest'
import { createDriveAvatarStore, driveImageUrl } from './driveAvatarStore'
import { MISSING_FOLDER_MESSAGE } from './store'

type FakeFile = { id: string; name: string; trashed: boolean; sharing: unknown[] }

const stubDrive = (existing: readonly string[]) => {
  const files: FakeFile[] = existing.map((name, i) => ({ id: `id-${i}`, name, trashed: false, sharing: [] }))
  const queries: string[] = []
  const toApi = (file: FakeFile) => ({
    getId: () => file.id,
    getName: () => file.name,
    setTrashed: (value: boolean) => {
      file.trashed = value
    },
    setSharing: (...args: unknown[]) => {
      file.sharing = args
    },
  })
  const folder = {
    createFile: (blob: { name: string }) => {
      const file: FakeFile = { id: 'new-id', name: blob.name, trashed: false, sharing: [] }
      files.push(file)
      return toApi(file)
    },
    searchFiles: (query: string) => {
      queries.push(query)
      const matches = files.filter((f) => !f.trashed).map(toApi)
      let index = 0
      return { hasNext: () => index < matches.length, next: () => matches[index++] }
    },
  }
  vi.stubGlobal('DriveApp', {
    getFolderById: (id: string) => (id === 'folder-1' ? folder : (() => { throw new Error('no folder') })()),
    Access: { ANYONE_WITH_LINK: 'ANYONE_WITH_LINK' },
    Permission: { VIEW: 'VIEW' },
  })
  vi.stubGlobal('Utilities', {
    base64Decode: (data: string) => [data],
    newBlob: (_bytes: unknown, _mime: string, name: string) => ({ name }),
  })
  return { files, queries }
}

afterEach(() => vi.unstubAllGlobals())

describe('createDriveAvatarStore', () => {
  it('fails with a clear message when the folder is not configured', () => {
    const store = createDriveAvatarStore('')
    expect(() => store.save('P0001.png', 'image/png', 'AAAA')).toThrow(MISSING_FOLDER_MESSAGE)
    expect(() => store.removeAll('P0001.')).toThrow(MISSING_FOLDER_MESSAGE)
  })

  it('creates the file shared by link and returns the image URL', () => {
    const { files } = stubDrive([])
    const saved = createDriveAvatarStore('folder-1').save('P0001.png', 'image/png', 'AAAA')
    expect(saved.id).toBe('new-id')
    expect(saved.url).toBe(driveImageUrl('new-id'))
    expect(saved.url).toBe('https://lh3.googleusercontent.com/d/new-id')
    expect(files[0]?.sharing).toEqual(['ANYONE_WITH_LINK', 'VIEW'])
  })

  it('trashes only the player files', () => {
    const { files } = stubDrive(['P0001.png', 'P0001.jpg', 'P00010.png', 'P0002.png'])
    createDriveAvatarStore('folder-1').removeAll('P0001.')
    expect(files.filter((f) => f.trashed).map((f) => f.name)).toEqual(['P0001.png', 'P0001.jpg'])
  })

  it('keeps the excepted file by id even if an old one has the same name', () => {
    const { files } = stubDrive(['P0001.png', 'P0001.png'])
    createDriveAvatarStore('folder-1').removeAll('P0001.', 'id-1')
    expect(files.map((f) => f.trashed)).toEqual([true, false])
  })

  it('escapes quotes in the search query', () => {
    const { queries } = stubDrive([])
    createDriveAvatarStore('folder-1').removeAll("a'b.")
    expect(queries[0]).toContain("a\\'b.")
  })
})
