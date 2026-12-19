import { describe, expect, it } from 'vitest'
import { base64OfSize } from '../testing/base64'
import {
  avatarFileName,
  avatarFilePrefix,
  decodedSize,
  MAX_AVATAR_BYTES,
  validateAvatarUpload,
} from './rules'


describe('validateAvatarUpload', () => {
  it.each(['image/jpeg', 'image/png', 'image/webp'])('accepts %s', (mimeType) => {
    expect(validateAvatarUpload(mimeType, base64OfSize(10))).toEqual({
      ok: true,
      value: { mimeType, dataBase64: base64OfSize(10) },
    })
  })

  it.each(['image/gif', 'text/html', '', 3, null, undefined])('rejects the type %s', (mimeType) => {
    expect(validateAvatarUpload(mimeType, base64OfSize(10)).ok).toBe(false)
  })

  it.each(['', 'not base64!', 'abc', 'ab=c', 3, null, undefined])('rejects the data %s', (data) => {
    expect(validateAvatarUpload('image/png', data).ok).toBe(false)
  })

  it('accepts exactly 300 KB and rejects one byte more', () => {
    expect(validateAvatarUpload('image/png', base64OfSize(MAX_AVATAR_BYTES)).ok).toBe(true)
    const tooBig = validateAvatarUpload('image/png', base64OfSize(MAX_AVATAR_BYTES + 1))
    expect(tooBig).toEqual({ ok: false, message: 'La imagen no puede superar 300 KB' })
  })

  it('explains each error in Spanish', () => {
    expect(validateAvatarUpload('image/gif', 'AAAA')).toEqual({
      ok: false,
      message: 'El formato de la imagen no es válido (usa JPG, PNG o WebP)',
    })
    expect(validateAvatarUpload('image/png', '')).toEqual({ ok: false, message: 'La imagen no es válida' })
  })
})

describe('decodedSize', () => {
  it.each([1, 2, 3, 4, 100, 1001])('matches the real size of %s bytes', (bytes) => {
    expect(decodedSize(base64OfSize(bytes))).toBe(bytes)
  })
})

describe('file names', () => {
  it('builds <playerId>.<ext> and a prefix that matches only that player', () => {
    expect(avatarFileName('P0001', 'image/jpeg')).toBe('P0001.jpg')
    expect(avatarFileName('P0001', 'image/png')).toBe('P0001.png')
    expect(avatarFileName('P0001', 'image/webp')).toBe('P0001.webp')
    expect(avatarFilePrefix('P0001')).toBe('P0001.')
    expect('P00010.jpg'.startsWith(avatarFilePrefix('P0001'))).toBe(false)
  })
})
