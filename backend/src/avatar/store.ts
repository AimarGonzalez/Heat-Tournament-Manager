export type SavedAvatar = { readonly id: string; readonly url: string }

export type AvatarStore = {
  readonly save: (fileName: string, mimeType: string, dataBase64: string) => SavedAvatar
  readonly removeAll: (fileNamePrefix: string, exceptId?: string) => void
}

export const MISSING_FOLDER_MESSAGE = 'Falta configurar la carpeta de imágenes'

export type MemoryAvatarStore = AvatarStore & { readonly fileNames: () => readonly string[] }

export const createMemoryAvatarStore = (): MemoryAvatarStore => {
  let files: Readonly<Record<string, string>> = {}
  let counter = 0
  const nameOf = (key: string): string => key.slice(key.indexOf(':') + 1)
  return {
    save: (fileName, mimeType, dataBase64) => {
      counter += 1
      const id = `mem-${counter}`
      files = { ...files, [`${id}:${fileName}`]: '' }
      return { id, url: `data:${mimeType};base64,${dataBase64}` }
    },
    removeAll: (fileNamePrefix, exceptId) => {
      files = Object.fromEntries(
        Object.entries(files).filter(
          ([key]) => key.startsWith(`${exceptId ?? '\u0000'}:`) || !nameOf(key).startsWith(fileNamePrefix),
        ),
      )
    },
    fileNames: () => Object.keys(files).map(nameOf),
  }
}
