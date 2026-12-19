import { describe, expect, it } from 'vitest'
import type { UploadAvatarResponse } from '@shared/api/contract'
import { MISSING_FOLDER_MESSAGE, createMemoryAvatarStore } from '../avatar/store'
import { changeLogTable } from '../audit/tables'
import { base64OfSize } from '../testing/base64'
import { buildDeps, dataOf, errorCodeOf, handlerFor, post } from '../testing/fixtures'
import { playersTable } from './tables'

const png = { mimeType: 'image/png', dataBase64: base64OfSize(20) }

const setUp = () => {
  const avatarStore = createMemoryAvatarStore()
  const errors: unknown[] = []
  const deps = { ...buildDeps(), avatarStore, logError: (e: unknown) => void errors.push(e) }
  return { deps, avatarStore, errors, handle: handlerFor(deps) }
}

describe('uploadAvatar', () => {
  it('stores the image, saves the URL on the caller row only and logs the change', () => {
    const { deps, avatarStore, handle } = setUp()
    const { player } = dataOf<UploadAvatarResponse>(post(handle, 'uploadAvatar', 'token-p1', png))
    expect(player.avatarUrl).toBe(`data:image/png;base64,${png.dataBase64}`)
    expect(avatarStore.fileNames()).toEqual(['P0001.png'])
    expect(deps.store.readAll(playersTable).map((p) => p.avatarUrl)).toEqual([player.avatarUrl, ''])
    expect(deps.store.readAll(changeLogTable)).toMatchObject([
      { actorId: 'P0001', entity: 'Players.avatarUrl', entityKey: 'P0001', oldValue: '', newValue: player.avatarUrl },
    ])
  })

  it('replaces the previous image of the player', () => {
    const { avatarStore, handle } = setUp()
    post(handle, 'uploadAvatar', 'token-p1', png)
    post(handle, 'uploadAvatar', 'token-p1', { ...png, mimeType: 'image/jpeg' })
    expect(avatarStore.fileNames()).toEqual(['P0001.jpg'])
  })

  it('keeps the images of other players', () => {
    const { avatarStore, handle } = setUp()
    post(handle, 'uploadAvatar', 'token-p1', png)
    post(handle, 'uploadAvatar', 'token-p2', png)
    expect(avatarStore.fileNames()).toEqual(['P0001.png', 'P0002.png'])
  })

  it('requires a session', () => {
    const { handle } = setUp()
    expect(errorCodeOf(post(handle, 'uploadAvatar', undefined, png))).toBe('UNAUTHENTICATED')
  })

  it.each([
    ['unsupported type', { ...png, mimeType: 'image/gif' }],
    ['invalid base64', { ...png, dataBase64: '***' }],
    ['empty data', { ...png, dataBase64: '' }],
    ['too big', { ...png, dataBase64: base64OfSize(300 * 1024 + 1) }],
    ['missing body', undefined],
  ])('rejects %s without touching anything', (_name, payload) => {
    const { deps, avatarStore, handle } = setUp()
    expect(errorCodeOf(post(handle, 'uploadAvatar', 'token-p1', payload))).toBe('INVALID_INPUT')
    expect(avatarStore.fileNames()).toEqual([])
    expect(deps.store.readAll(changeLogTable)).toEqual([])
  })

  it('answers NOT_FOUND when the caller has no player row yet', () => {
    const { handle } = setUp()
    expect(errorCodeOf(post(handle, 'uploadAvatar', 'token-new', png))).toBe('NOT_FOUND')
  })

  it('shows the new image in getHome right away (cache invalidated)', () => {
    const { handle } = setUp()
    post(handle, 'getHome')
    post(handle, 'uploadAvatar', 'token-p1', png)
    const home = dataOf<{ registeredPlayers: { playerId: string; avatarUrl: string }[] }>(post(handle, 'getHome'))
    expect(home.registeredPlayers.find((p) => p.playerId === 'P0001')?.avatarUrl).toContain('data:image/png')
  })

  it('reports the missing folder configuration as INTERNAL with a clear message', () => {
    const { deps, errors } = setUp()
    const failing = {
      ...deps,
      avatarStore: {
        save: () => {
          throw new Error(MISSING_FOLDER_MESSAGE)
        },
        removeAll: () => undefined,
      },
    }
    const response = post(handlerFor(failing), 'uploadAvatar', 'token-p1', png)
    expect(response).toEqual({ ok: false, error: { code: 'INTERNAL', message: MISSING_FOLDER_MESSAGE } })
    expect(errors).toHaveLength(1)
  })

  it('keeps the old image and URL when saving the new one fails', () => {
    const { deps, avatarStore, handle } = setUp()
    const { player: first } = dataOf<UploadAvatarResponse>(post(handle, 'uploadAvatar', 'token-p1', png))
    const failing = {
      ...deps,
      avatarStore: { ...avatarStore, save: () => { throw new Error('quota exceeded') } },
    }
    const response = post(handlerFor(failing), 'uploadAvatar', 'token-p1', { ...png, mimeType: 'image/jpeg' })
    expect(errorCodeOf(response)).toBe('INTERNAL')
    expect(avatarStore.fileNames()).toEqual(['P0001.png'])
    expect(deps.store.readAll(playersTable)[0]?.avatarUrl).toBe(first.avatarUrl)
  })

  it('does not trash the new file and still answers ok when old-file cleanup fails', () => {
    const { deps, avatarStore, errors } = setUp()
    const failing = {
      ...deps,
      avatarStore: { ...avatarStore, removeAll: () => { throw new Error('drive down') } },
    }
    const response = post(handlerFor(failing), 'uploadAvatar', 'token-p1', png)
    expect(response.ok).toBe(true)
    expect(errors).toHaveLength(1)
  })

  it('saves the new file before trashing the old ones, excluding the new one', () => {
    const { deps, avatarStore } = setUp()
    const calls: string[] = []
    const spy = {
      ...deps,
      avatarStore: {
        save: (...args: Parameters<typeof avatarStore.save>) => {
          calls.push('save')
          return avatarStore.save(...args)
        },
        removeAll: (prefix: string, exceptId?: string) => {
          calls.push(`removeAll:${prefix}:${exceptId}`)
          avatarStore.removeAll(prefix, exceptId)
        },
      },
    }
    post(handlerFor(spy), 'uploadAvatar', 'token-p1', png)
    expect(calls).toEqual(['save', 'removeAll:P0001.:mem-1'])
  })

  it('hides other store failures behind a generic message', () => {
    const { deps } = setUp()
    const failing = {
      ...deps,
      avatarStore: { save: () => { throw new Error('quota exceeded') }, removeAll: () => undefined },
    }
    const response = post(handlerFor(failing), 'uploadAvatar', 'token-p1', png)
    expect(response).toEqual({ ok: false, error: { code: 'INTERNAL', message: 'No se pudo guardar la imagen' } })
  })
})

describe('removeAvatar', () => {
  it('deletes the files, clears the URL and logs the change', () => {
    const { deps, avatarStore, handle } = setUp()
    const { player: uploaded } = dataOf<UploadAvatarResponse>(post(handle, 'uploadAvatar', 'token-p1', png))
    const { player } = dataOf<UploadAvatarResponse>(post(handle, 'removeAvatar', 'token-p1', {}))
    expect(player.avatarUrl).toBe('')
    expect(avatarStore.fileNames()).toEqual([])
    expect(deps.store.readAll(changeLogTable).at(-1)).toMatchObject({
      entity: 'Players.avatarUrl',
      oldValue: uploaded.avatarUrl,
      newValue: '',
    })
  })

  it('requires a session', () => {
    expect(errorCodeOf(post(setUp().handle, 'removeAvatar', undefined, {}))).toBe('UNAUTHENTICATED')
  })

  it('answers NOT_FOUND when the caller has no player row yet', () => {
    expect(errorCodeOf(post(setUp().handle, 'removeAvatar', 'token-new', {}))).toBe('NOT_FOUND')
  })
})
