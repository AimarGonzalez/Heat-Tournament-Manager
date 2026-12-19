import type { LiveChampionship } from '@shared/api/contract'
import { CurrentCards } from './CurrentCards'
import { LiveTables } from './LiveTables'
import { NextRace } from './NextRace'
import { RaceResults } from './RaceResults'
import { Standings } from './Standings'

type Props = { readonly live: LiveChampionship }

export const LiveChampionshipView = ({ live }: Props) => (
  <section aria-label="Campeonato en curso" className="mb-5">
    <h1>{live.name}</h1>
    <p className="text-muted">Campeonato en curso · {live.raceCount} carreras</p>
    <Standings standings={live.standings} />
    <NextRace nextRace={live.nextRace} />
    <LiveTables tables={live.tables} />
    <CurrentCards live={live} />
    <RaceResults live={live} />
  </section>
)
