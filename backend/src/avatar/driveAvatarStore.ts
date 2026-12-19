import { MISSING_FOLDER_MESSAGE, type AvatarStore } from './store'

export const driveImageUrl = (fileId: string): string => `https://lh3.googleusercontent.com/d/${fileId}`

const escapeQuery = (value: string): string => value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")

const failMissingFolder = (): never => {
  throw new Error(MISSING_FOLDER_MESSAGE)
}

export const createDriveAvatarStore = (folderId: string): AvatarStore => {
  if (folderId === '') {
    return { save: failMissingFolder, removeAll: failMissingFolder }
  }
  const folder = () => DriveApp.getFolderById(folderId)
  return {
    save: (fileName, mimeType, dataBase64) => {
      const blob = Utilities.newBlob(Utilities.base64Decode(dataBase64), mimeType, fileName)
      const file = folder().createFile(blob)
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW)
      return { id: file.getId(), url: driveImageUrl(file.getId()) }
    },
    removeAll: (fileNamePrefix, exceptId) => {
      const files = folder().searchFiles(
        `title contains '${escapeQuery(fileNamePrefix)}' and trashed = false`,
      )
      while (files.hasNext()) {
        const file = files.next()
        if (file.getId() !== exceptId && file.getName().startsWith(fileNamePrefix)) file.setTrashed(true)
      }
    },
  }
}
