import type { AvatarMimeType } from '@shared/api/contract'

export const MAX_AVATAR_BYTES = 300 * 1024

export const AVATAR_MIME_TYPES: readonly AvatarMimeType[] = ['image/jpeg', 'image/png', 'image/webp']

export type AvatarUpload = {
  readonly mimeType: AvatarMimeType
  readonly dataBase64: string
}

export type AvatarValidation =
  | { readonly ok: true; readonly value: AvatarUpload }
  | { readonly ok: false; readonly message: string }

const EXTENSIONS: Readonly<Record<AvatarMimeType, string>> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/

const isAvatarMimeType = (value: unknown): value is AvatarMimeType =>
  AVATAR_MIME_TYPES.some((type) => type === value)

export const isValidBase64 = (value: string): boolean =>
  value.length % 4 === 0 && BASE64_PATTERN.test(value)

export const decodedSize = (base64: string): number => {
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0
  return (base64.length / 4) * 3 - padding
}

export const avatarFileName = (playerId: string, mimeType: AvatarMimeType): string =>
  `${playerId}.${EXTENSIONS[mimeType]}`

export const avatarFilePrefix = (playerId: string): string => `${playerId}.`

export const validateAvatarUpload = (mimeType: unknown, dataBase64: unknown): AvatarValidation => {
  if (!isAvatarMimeType(mimeType)) {
    return { ok: false, message: 'El formato de la imagen no es válido (usa JPG, PNG o WebP)' }
  }
  if (typeof dataBase64 !== 'string' || dataBase64 === '' || !isValidBase64(dataBase64)) {
    return { ok: false, message: 'La imagen no es válida' }
  }
  if (decodedSize(dataBase64) > MAX_AVATAR_BYTES) {
    return { ok: false, message: 'La imagen no puede superar 300 KB' }
  }
  return { ok: true, value: { mimeType, dataBase64 } }
}
