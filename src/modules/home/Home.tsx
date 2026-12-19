import { Alert } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { GetHomeResponse } from '@shared/api/contract'
import { QueryView } from '../../ui'
import { StartChampionship } from '../admin'
import { DebugTools } from '../debug'
import { sessionOf, useSession } from '../identity'
import { LiveChampionshipView, useHome } from '../live'
import { PaymentStatus } from '../registration'
import { ChampionshipDates } from './ChampionshipDates'
import { CountdownBanner } from './CountdownBanner'
import { FinishedChampionshipView } from './FinishedChampionshipView'
import { RegisteredPlayers } from './RegisteredPlayers'

type UpcomingProps = {
  readonly home: GetHomeResponse
  readonly loggedIn: boolean
  readonly isAdmin: boolean
  readonly onChanged: () => void
}

const Upcoming = ({ home, loggedIn, isAdmin, onChanged }: UpcomingProps) => {
  const { championship, registeredPlayers, live, lastFinished } = home
  if (championship === null) {
    if (live !== null) return null
    return (
      <>
        {lastFinished !== null && <FinishedChampionshipView finished={lastFinished} />}
        <Alert variant="info">Todavía no hay un próximo campeonato.</Alert>
      </>
    )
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
  const { query, refresh } = useHome()
  const { state } = useSession()
  const session = sessionOf(state)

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
