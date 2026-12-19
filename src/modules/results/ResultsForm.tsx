import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import type { LiveChampionship, LiveTable } from '@shared/api/contract'
import { useApiRuntime } from '../../api'
import { playerNames } from '../live'
import { draftFromResults, entriesFromDraft, lastSave, resultsFor } from './formState'
import type { PositionDraft } from './formState'

type Props = {
  readonly live: LiveChampionship
  readonly raceNumber: number
  readonly table: LiveTable
  readonly onSaved: () => void
}

const formatWhen = (iso: string): string =>
  new Date(iso).toLocaleString('es-ES', { timeZone: 'Europe/Madrid' })

export const ResultsForm = ({ live, raceNumber, table, onSaved }: Props) => {
  const { client } = useApiRuntime()
  const saved = resultsFor(live, raceNumber, table.tableNumber)
  const formKey = `${raceNumber}-${table.tableNumber}`
  const [edit, setEdit] = useState<{ readonly key: string; readonly values: PositionDraft } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const draft = edit?.key === formKey ? edit.values : draftFromResults(saved)
  const names = playerNames(live)
  const last = lastSave(saved)

  const choose = (playerId: string, position: string) => {
    setConfirmed(false)
    setEdit({ key: formKey, values: { ...draft, [playerId]: position } })
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const response = await client.saveRaceResults({
      championshipId: live.championshipId,
      raceNumber,
      tableNumber: table.tableNumber,
      positions: entriesFromDraft(draft),
    })
    if (response.ok) {
      setError(null)
      setConfirmed(true)
      onSaved()
    } else {
      setConfirmed(false)
      setError(response.error.message)
    }
  }

  return (
    <Form onSubmit={(event) => void submit(event)} aria-label={`Resultados carrera ${raceNumber} mesa ${table.tableNumber}`}>
      <h2 className="h5">Mesa {table.tableNumber}</h2>
      {table.players.map((player) => (
        <Form.Group key={player.playerId} className="d-flex align-items-center gap-2 mb-2" controlId={`pos-${player.playerId}`}>
          <Form.Label className="mb-0 flex-grow-1">{player.displayName}</Form.Label>
          <Form.Select
            className="w-auto"
            aria-label={`Posición de ${player.displayName}`}
            value={draft[player.playerId] ?? ''}
            onChange={(event) => choose(player.playerId, event.target.value)}
          >
            <option value="">—</option>
            {Array.from({ length: table.players.length }, (_, index) => index + 1).map((position) => (
              <option key={position} value={position}>
                {position}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
      ))}
      {error !== null && <Alert variant="danger">{error}</Alert>}
      {confirmed && <Alert variant="success">Resultados guardados.</Alert>}
      {last !== null && (
        <p className="text-muted">
          Guardado por {names.get(last.updatedBy) ?? last.updatedBy} el {formatWhen(last.updatedAt)}
        </p>
      )}
      <Button type="submit">Guardar resultados</Button>
    </Form>
  )
}
