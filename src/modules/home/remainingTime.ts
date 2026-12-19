import type { PublicChampionshipDate } from '@shared/api/contract'

export type Remaining = {
  readonly days: number
  readonly hours: number
  readonly minutes: number
  readonly seconds: number
}

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export const remainingTime = (target: Date, now: Date): Remaining => {
  const diff = Math.max(0, target.getTime() - now.getTime())
  return {
    days: Math.floor(diff / DAY),
    hours: Math.floor((diff % DAY) / HOUR),
    minutes: Math.floor((diff % HOUR) / MINUTE),
    seconds: Math.floor((diff % MINUTE) / SECOND),
  }
}

export const dateStart = ({ date, startTime }: Pick<PublicChampionshipDate, 'date' | 'startTime'>): Date | null => {
  const time = /(\d{1,2}):(\d{2})/.exec(startTime)
  if (time === null) return null
  const start = new Date(`${date.slice(0, 10)}T${time[1].padStart(2, '0')}:${time[2]}:00`)
  return Number.isNaN(start.getTime()) ? null : start
}

export const nextStart = (dates: readonly PublicChampionshipDate[], now: Date): Date | null => {
  const upcoming = dates
    .flatMap((entry) => {
      const start = dateStart(entry)
      return start === null || start.getTime() < now.getTime() ? [] : [start]
    })
    .sort((a, b) => a.getTime() - b.getTime())
  return upcoming[0] ?? null
}
