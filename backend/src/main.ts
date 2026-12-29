import { forcePublish } from './competition/homeCache'
import { createDriveAvatarStore } from './avatar/driveAvatarStore'
import { createScriptCache } from './cache/scriptCache'
import { SPREADSHEET_TIME_ZONE, type Config, type Deps } from './deps'
import { createEntryPoints } from './http/body'
import { createRequestHandler } from './http/router'
import { createTokenVerifier } from './identity/tokenVerifier'
import { createSpreadsheetStore } from './store/spreadsheetStore'
import { fail, type ApiResponse } from '@shared/api/contract'

const readConfig = (): Config => {
  const properties = PropertiesService.getScriptProperties()
  return {
    oauthClientId: properties.getProperty('OAUTH_CLIENT_ID') ?? '',
    environment: properties.getProperty('ENVIRONMENT') === 'test' ? 'test' : 'production',
  }
}

const sha256 = (value: string): string =>
  Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value),
  )

const formatIn =
  (timeZone: string) =>
  (date: Date, pattern: string): string =>
    Utilities.formatDate(date, timeZone, pattern)

const fetchJson = (url: string): unknown =>
  JSON.parse(UrlFetchApp.fetch(url, { muteHttpExceptions: true }).getContentText())

const buildDeps = (): Deps => {
  const config = readConfig()
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
  const cache = createScriptCache(CacheService.getScriptCache())
  const clock = () => new Date()
  return {
    store: createSpreadsheetStore(
      spreadsheet,
      formatIn(spreadsheet.getSpreadsheetTimeZone()),
      LockService,
    ),
    clock,
    random: Math.random,
    formatDate: formatIn(SPREADSHEET_TIME_ZONE),
    cache,
    avatarStore: createDriveAvatarStore(
      PropertiesService.getScriptProperties().getProperty('AVATAR_FOLDER_ID') ?? '',
    ),
    config,
    tokenVerifier: createTokenVerifier({
      fetchJson,
      cache,
      hash: sha256,
      clientId: config.oauthClientId,
      nowSeconds: () => Math.floor(clock().getTime() / 1000),
    }),
    logError: (error) => console.error(error),
  }
}

const toJson = (response: ApiResponse<unknown>): GoogleAppsScript.Content.TextOutput =>
  ContentService.createTextOutput(JSON.stringify(response)).setMimeType(
    ContentService.MimeType.JSON,
  )

type EntryPoints = ReturnType<typeof createEntryPoints>

const respond = (run: (entryPoints: EntryPoints) => ApiResponse<unknown>) => {
  try {
    return toJson(run(createEntryPoints(createRequestHandler(buildDeps()))))
  } catch (error) {
    console.error(error)
    return toJson(fail('INTERNAL', 'Error interno'))
  }
}

const doGet = (e: Parameters<EntryPoints['doGet']>[0]) => respond((entry) => entry.doGet(e))

const doPost = (e: Parameters<EntryPoints['doPost']>[0]) => respond((entry) => entry.doPost(e))

const onOpen = () => {
  SpreadsheetApp.getUi()
    .createMenu('HEAT')
    .addItem('Force publish now', 'forcePublishNow')
    .addToUi()
}

const forcePublishNow = () => {
  const toast = (message: string) =>
    SpreadsheetApp.getActiveSpreadsheet().toast(message, 'HEAT')
  try {
    forcePublish(buildDeps())
    toast('Published')
  } catch (error) {
    console.error(error)
    toast(error instanceof Error ? error.message : String(error))
  }
}

Object.assign(globalThis, { doGet, doPost, onOpen, forcePublishNow })
