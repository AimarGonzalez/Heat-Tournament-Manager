import { createContext, useContext, useEffect, useState } from 'react'

export type Clock = () => Date

export const ClockContext = createContext<Clock>(() => new Date())

export const useClock = (): Clock => useContext(ClockContext)

export const useNow = (intervalMs: number): Date => {
  const clock = useClock()
  const [nowMs, setNowMs] = useState(() => clock().getTime())

  useEffect(() => {
    const id = setInterval(() => setNowMs(clock().getTime()), intervalMs)
    return () => clearInterval(id)
  }, [clock, intervalMs])

  return new Date(nowMs)
}
