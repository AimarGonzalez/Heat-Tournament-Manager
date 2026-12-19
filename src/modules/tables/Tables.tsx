import { useCallback, useState } from 'react'
import { Alert } from 'react-bootstrap'
import type { ApiResponse, LiveChampionship, LiveResponse } from '@shared/api/contract'
import { useApiQuery, useApiRuntime } from '../../api'
import { Loading, QueryView } from '../../ui'
import { sessionOf, useSession } from '../identity'
import { TableControls } from './TableControls'
import { TablesBoard } from './TablesBoard'

type EditorProps = { readonly initial: LiveChampionship }

const TablesEditor = ({ initial }: EditorProps) => {
  const { client } = useApiRuntime()
  const [live, setLive] = useState(initial)
  const [error, setError] = useState<string | null>(null)

  const apply = useCallback(async (request: Promise<ApiResponse<LiveResponse>>) => {
    const response = await request
    if (response.ok) {
      setLive(response.data.live)
      setError(null)
    } else setError(response.error.message)
  }, [])

  const { championshipId } = live
  return (
    <>
      <h1>Mesas · {live.name}</h1>
      {error !== null && <Alert variant="danger">{error}</Alert>}
      <TableControls
        tableCount={live.tableCount}
        onSetTableCount={(tableCount) => apply(client.setTableCount({ championshipId, tableCount }))}
        onAssign={(mode) => apply(client.assignTables({ championshipId, mode }))}
        onEmpty={() => apply(client.emptyTables({ championshipId }))}
      />
      <TablesBoard
        live={live}
        onMove={(playerId, tableNumber) => apply(client.movePlayer({ championshipId, playerId, tableNumber }))}
        onCategory={async (playerId, category) => {
          const response = await client.setPlayerCategory({ playerId, category })
          setError(response.ok ? null : response.error.message)
          return response.ok ? response.data.player.category : undefined
        }}
      />
    </>
  )
}

export const Tables = () => {
  const { client } = useApiRuntime()
  const { state } = useSession()
  const fetcher = useCallback(() => client.getHome(), [client])
  const query = useApiQuery(fetcher)

  if (state.status === 'loading') return <Loading />
  if (sessionOf(state)?.isAdmin !== true) {
    return <Alert variant="warning">Solo los administradores pueden gestionar las mesas.</Alert>
  }
  return (
    <QueryView query={query}>
      {({ live }) =>
        live === null ? (
          <Alert variant="info">No hay ningún campeonato en curso.</Alert>
        ) : (
          <TablesEditor initial={live} />
        )
      }
    </QueryView>
  )
}
