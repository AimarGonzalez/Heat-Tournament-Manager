import { useNow } from '../../ui'
import { nextStart, remainingTime } from './remainingTime'
import type { PublicChampionshipDate } from '@shared/api/contract'

type Props = { readonly dates: readonly PublicChampionshipDate[] }

export const CountdownBanner = ({ dates }: Props) => {
  const now = useNow(1000)
  const start = nextStart(dates, now)
  if (start === null) return null
  const { days, hours, minutes, seconds } = remainingTime(start, now)
  return (
    <p className="fs-5" aria-label="Cuenta atrás">
      Empieza en {days}d {hours}h {minutes}m {seconds}s
    </p>
  )
}
