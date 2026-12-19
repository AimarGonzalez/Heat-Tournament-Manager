import { useCallback, useState } from 'react'
import { Alert, Form } from 'react-bootstrap'
import type { LiveChampionship } from '@shared/api/contract'
import { useApiQuery, useApiRuntime } from '../../api'
import { Loading, QueryView } from '../../ui'
import { sessionOf, useSession } from '../identity'
import { ResultsForm } from './ResultsForm'
import { tableOf, visibleTables } from './formState'

type PickerProps = {
  readonly live: LiveChampionship
  readonly isAdmin: boolean
  readonly playerId: string | null
  readonly onSaved: () => void
}

const ResultsPicker = ({ live, isAdmin, playerId, onSaved }: PickerProps) => {
  const [race, setRace] = useState<number | null>(null)
  const [tableChoice, setTableChoice] = useState<number | null>(null)
  const tables = visibleTables(live, isAdmin, playerId)
  const raceNumber = race ?? live.nextRace?.raceNumber ?? 1
  const own = tableOf(live, playerId)
  const table = tables.find((candidate) => candidate.tableNumber === (tableChoice ?? own?.tableNumber)) ?? tables[0]

  if (tables.length === 0) {
    return <Alert variant="info">No estás sentado en ninguna mesa de este campeonato.</Alert>
  }
  return (
    <>
      <div className="d-flex gap-3 mb-3">
        <Form.Group controlId="race-select">
          <Form.Label>Carrera</Form.Label>
          <Form.Select value={raceNumber} onChange={(event) => setRace(Number(event.target.value))}>
            {live.races.map((entry) => (
              <option key={entry.raceNumber} value={entry.raceNumber}>
                Carrera {entry.raceNumber}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
        <Form.Group controlId="table-select">
          <Form.Label>Mesa</Form.Label>
          <Form.Select
            disabled={tables.length === 1}
            value={table?.tableNumber}
            onChange={(event) => setTableChoice(Number(event.target.value))}
          >
            {tables.map((entry) => (
              <option key={entry.tableNumber} value={entry.tableNumber}>
                Mesa {entry.tableNumber}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
      </div>
      {table !== undefined && <ResultsForm live={live} raceNumber={raceNumber} table={table} onSaved={onSaved} />}
    </>
  )
}

export const Results = () => {
  const { client } = useApiRuntime()
  const { state } = useSession()
  const [version, setVersion] = useState(0)
  const fetcher = useCallback(() => client.getHome(), [client])
  const query = useApiQuery(fetcher, version)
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
            <ResultsPicker
              live={live}
              isAdmin={session.isAdmin}
              playerId={session.player.playerId}
              onSaved={() => setVersion((current) => current + 1)}
            />
          )
        }
      </QueryView>
    </>
  )
}
