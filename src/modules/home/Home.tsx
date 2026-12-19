import { useCallback } from 'react'
import { Alert } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useApiQuery, useApiRuntime } from '../../api'
import { QueryView } from '../../ui'
import { sessionOf, useSession } from '../identity'
import { PaymentStatus } from '../registration'
import { ChampionshipDates } from './ChampionshipDates'
import { CountdownBanner } from './CountdownBanner'
import { RegisteredPlayers } from './RegisteredPlayers'

export const Home = () => {
  const { client } = useApiRuntime()
  const { state } = useSession()
  const fetcher = useCallback(() => client.getHome(), [client])
  const query = useApiQuery(fetcher)
  const loggedIn = sessionOf(state) !== null

  return (
    <QueryView query={query}>
      {({ championship, registeredPlayers }) =>
        championship === null ? (
          <Alert variant="info">Todavía no hay un próximo campeonato.</Alert>
        ) : (
          <>
            <h1>{championship.name}</h1>
            <ChampionshipDates dates={championship.dates} />
            <CountdownBanner dates={championship.dates} />
            {loggedIn && <PaymentStatus championshipId={championship.championshipId} />}
            <Link to="/inscripcion" className="btn btn-primary mb-4">
              Inscribirse
            </Link>
            <RegisteredPlayers players={registeredPlayers} />
          </>
        )
      }
    </QueryView>
  )
}
