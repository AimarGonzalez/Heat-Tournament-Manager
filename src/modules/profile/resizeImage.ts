import { createContext, useContext } from 'react'
import type { AvatarMimeType } from '@shared/api/contract'

export const AVATAR_SIZE = 256
export const AVATAR_QUALITY = 0.85

export type ResizedImage = { readonly mimeType: AvatarMimeType; readonly dataBase64: string }

export type ImageResizer = (file: Blob) => Promise<ResizedImage>

export type CropRect = { readonly x: number; readonly y: number; readonly size: number }

export const centerCrop = (width: number, height: number): CropRect => {
  const size = Math.min(width, height)
  return { x: Math.floor((width - size) / 2), y: Math.floor((height - size) / 2), size }
}

export const stripDataUrlPrefix = (dataUrl: string): string => dataUrl.slice(dataUrl.indexOf(',') + 1)

export const canvasResizer: ImageResizer = async (file) => {
  const bitmap = await createImageBitmap(file)
  const crop = centerCrop(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = AVATAR_SIZE
  canvas.height = AVATAR_SIZE
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas no disponible')
  context.drawImage(bitmap, crop.x, crop.y, crop.size, crop.size, 0, 0, AVATAR_SIZE, AVATAR_SIZE)
  bitmap.close()
  return {
    mimeType: 'image/jpeg',
    dataBase64: stripDataUrlPrefix(canvas.toDataURL('image/jpeg', AVATAR_QUALITY)),
  }
}

export const ImageResizerContext = createContext<ImageResizer>(canvasResizer)

export const useImageResizer = (): ImageResizer => useContext(ImageResizerContext)
