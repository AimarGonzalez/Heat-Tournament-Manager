import type { Cache } from './cache'

const MAX_TTL_SECONDS = 21600

export const createScriptCache = (service: GoogleAppsScript.Cache.Cache): Cache => ({
  get: (key) => service.get(key),
  put: (key, value, ttlSeconds) => service.put(key, value, Math.min(ttlSeconds, MAX_TTL_SECONDS)),
  remove: (key) => service.remove(key),
})
