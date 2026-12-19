import { useState } from 'react'
import { Alert, Form } from 'react-bootstrap'
import type { LiveChampionship } from '@shared/api/contract'
import { ClosingPanel } from '../closing'
import { ResultsForm } from './ResultsForm'
import { tableOf, visibleTables } from './formState'

type PickerProps = {
  readonly correction?: boolean
  readonly live: LiveChampionship
  readonly isAdmin: boolean
  readonly playerId: string
  readonly onSaved: () => void
}

export const ResultsPicker = ({ correction = false, live, isAdmin, playerId, onSaved }: PickerProps) => {
  const [race, setRace] = useState<number | null>(null)
  const [tableChoice, setTableChoice] = useState<number | null>(null)
  const tables = visibleTables(live, isAdmin, playerId)
  const raceNumber = race ?? live.nextRace?.raceNumber ?? 1
  const own = tableOf(live, playerId)
  const table = tables.find((candidate) => candidate.tableNumber === (tableChoice ?? own?.tableNumber)) ?? tables[0]

  if (tables.length === 0) {
    return (
      <>
        <Alert variant="info">No estás sentado en ninguna mesa de este campeonato.</Alert>
        {!correction && <ClosingPanel live={live} isAdmin={isAdmin} onClosed={onSaved} />}
      </>
    )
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
      {table !== undefined && (
        <ResultsForm
          live={live} raceNumber={raceNumber} table={table} viewerId={playerId}
          showValidation={!correction}
          onSaved={onSaved}
        />
      )}
      {!correction && <ClosingPanel live={live} isAdmin={isAdmin} onClosed={onSaved} />}
    </>
  )
}
