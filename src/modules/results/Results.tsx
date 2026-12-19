import { Alert } from 'react-bootstrap'
import { Loading, QueryView } from '../../ui'
import { sessionOf, useSession } from '../identity'
import { useHome } from '../live'
import { ResultsPicker } from './ResultsPicker'

export const Results = () => {
  const { state } = useSession()
  const { query, refresh } = useHome()
  const session = sessionOf(state)

  if (state.status === 'loading') return <Loading />
  if (session === null) return <Alert variant="info">Inicia sesión para registrar resultados.</Alert>
  return (
    <>
      <h1>Resultados</h1>
      <QueryView query={query}>
        {({ live }) =>
          live === null ? (
            <Alert variant="info">No hay ningún campeonato en curso.</Alert>
          ) : (
            <ResultsPicker live={live} isAdmin={session.isAdmin} playerId={session.player.playerId} onSaved={refresh} />
          )
        }
      </QueryView>
    </>
  )
}
