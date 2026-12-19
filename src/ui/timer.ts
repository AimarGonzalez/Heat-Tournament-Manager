import { createContext, useContext, useEffect, useState } from 'react'

export type Scheduler = (tick: () => void, intervalMs: number) => () => void

export const browserScheduler: Scheduler = (tick, intervalMs) => {
  const id = setInterval(tick, intervalMs)
  return () => clearInterval(id)
}

export const SchedulerContext = createContext<Scheduler>(browserScheduler)

export const useTicker = (intervalMs: number): number => {
  const scheduler = useContext(SchedulerContext)
  const [ticks, setTicks] = useState(0)

  useEffect(() => scheduler(() => setTicks((count) => count + 1), intervalMs), [scheduler, intervalMs])

  return ticks
}
