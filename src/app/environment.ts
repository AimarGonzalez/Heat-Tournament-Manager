import { readApiConfig } from '../api'
import type { AppEnvironment } from './AppProviders'

export const browserEnvironment = (): AppEnvironment => ({
  config: readApiConfig(import.meta.env),
  now: () => new Date(),
  localStorage: window.localStorage,
  sessionStorage: window.sessionStorage,
})
