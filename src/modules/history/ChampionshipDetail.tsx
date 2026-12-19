import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApiQuery, useApiRuntime } from '../../api'
import { sessionOf, useSession } from '../identity'
import { ResultsPicker } from '../results'
import { QueryView } from '../../ui'
import { FinishedChampionshipView } from '../home'

export const ChampionshipDetail = () => {
  const { championshipId = '' } = useParams()
  const { client } = useApiRuntime()
  const { state } = useSession()
  const session = sessionOf(state)
  const [version, setVersion] = useState(0)
  const fetcher = useCallback(() => client.getChampionship({ championshipId }), [client, championshipId])
  const query = useApiQuery(fetcher, version)
  return (
    <>
      <Link to="/historial">← Volver al historial</Link>
      <QueryView query={query}>
        {({ finished, detail }) => (
          <>
            <FinishedChampionshipView finished={finished} label="Campeonato terminado" />
            {session?.isAdmin === true && (
              <section aria-label="Corregir resultados" className="mb-4">
                <h2 className="h4">Corregir resultados</h2>
                <ResultsPicker
                  correction
                  live={detail}
                  isAdmin
                  playerId={session.player.playerId}
                  onSaved={() => setVersion((current) => current + 1)}
                />
              </section>
            )}
          </>
        )}
      </QueryView>
    </>
  )
}
