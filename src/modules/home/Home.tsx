import { useCallback, useState } from 'react'
import { Alert } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { GetHomeResponse } from '@shared/api/contract'
import { useApiQuery, useApiRuntime } from '../../api'
import { QueryView, useTicker } from '../../ui'
import { StartChampionship } from '../admin'
import { DebugTools } from '../debug'
import { sessionOf, useSession } from '../identity'
import { LIVE_REFRESH_MS, LiveChampionshipView } from '../live'
import { PaymentStatus } from '../registration'
import { ChampionshipDates } from './ChampionshipDates'
import { CountdownBanner } from './CountdownBanner'
import { RegisteredPlayers } from './RegisteredPlayers'

type UpcomingProps = {
  readonly home: GetHomeResponse
  readonly loggedIn: boolean
  readonly isAdmin: boolean
  readonly onChanged: () => void
}

const Upcoming = ({ home, loggedIn, isAdmin, onChanged }: UpcomingProps) => {
  const { championship, registeredPlayers, live } = home
  if (championship === null) {
    return live === null ? <Alert variant="info">Todavía no hay un próximo campeonato.</Alert> : null
  }
  return (
    <section aria-label="Próximo campeonato">
      <h1>{championship.name}</h1>
      <ChampionshipDates dates={championship.dates} />
      <CountdownBanner dates={championship.dates} />
      {loggedIn && <PaymentStatus championshipId={championship.championshipId} />}
      <Link to="/inscripcion" className="btn btn-primary mb-4">
        Inscribirse
      </Link>
      {isAdmin && live === null && championship.status === 'published' && (
        <StartChampionship championshipId={championship.championshipId} onStarted={onChanged} />
      )}
      <RegisteredPlayers players={registeredPlayers} />
    </section>
  )
}

export const Home = () => {
  const { client } = useApiRuntime()
  const { state } = useSession()
  const ticks = useTicker(LIVE_REFRESH_MS)
  const [version, setVersion] = useState(0)
  const fetcher = useCallback(() => client.getHome(), [client])
  const query = useApiQuery(fetcher, ticks + version)
  const session = sessionOf(state)
  const refresh = useCallback(() => setVersion((current) => current + 1), [])

  return (
    <QueryView query={query}>
      {(home) => (
        <>
          {home.live !== null && <LiveChampionshipView live={home.live} />}
          <Upcoming home={home} loggedIn={session !== null} isAdmin={session?.isAdmin === true} onChanged={refresh} />
          <DebugTools onGenerated={refresh} />
        </>
      )}
    </QueryView>
  )
}
