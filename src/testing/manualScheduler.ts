import type { Scheduler } from '../ui'

export type ManualScheduler = {
  readonly scheduler: Scheduler
  readonly tick: () => void
}

export const createManualScheduler = (): ManualScheduler => {
  let callbacks: readonly (() => void)[] = []
  return {
    scheduler: (callback) => {
      callbacks = [...callbacks, callback]
      return () => {
        callbacks = callbacks.filter((candidate) => candidate !== callback)
      }
    },
    tick: () => callbacks.forEach((callback) => callback()),
  }
}
