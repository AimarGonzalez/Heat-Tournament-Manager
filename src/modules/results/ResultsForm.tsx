import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import type { LiveChampionship, LiveTable } from '@shared/api/contract'
import { useApiRuntime } from '../../api'
import { playerNames } from '../live'
import { ValidationControl } from '../validation'
import { CardPicker } from './CardPicker'
import { cardDraftFor, changedCardPlayers } from './cardState'
import type { CardDraft } from './cardState'
import { draftFromResults, entriesFromDraft, lastSave, resultsFor, samePositions } from './formState'
import type { PositionDraft } from './formState'

type Props = {
  readonly live: LiveChampionship
  readonly raceNumber: number
  readonly table: LiveTable
  readonly viewerId: string
  readonly showValidation?: boolean
  readonly onSaved: () => void
}

type Edit = {
  readonly key: string
  readonly positions: PositionDraft
  readonly cards: CardDraft
}

const formatWhen = (iso: string): string =>
  new Date(iso).toLocaleString('es-ES', { timeZone: 'Europe/Madrid' })

export const ResultsForm = ({ live, raceNumber, table, viewerId, showValidation = true, onSaved }: Props) => {
  const { client } = useApiRuntime()
  const saved = resultsFor(live, raceNumber, table.tableNumber)
  const formKey = `${raceNumber}-${table.tableNumber}`
  const playerIds = table.players.map((player) => player.playerId)
  const [edit, setEdit] = useState<Edit | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [saving, setSaving] = useState(false)
  const current = edit?.key === formKey ? edit : null
  const positions = current?.positions ?? draftFromResults(saved)
  const cards = current?.cards ?? cardDraftFor(live, raceNumber, playerIds)
  const names = playerNames(live)
  const last = lastSave(saved)

  const change = (next: { readonly positions?: PositionDraft; readonly cards?: CardDraft }) => {
    setConfirmed(false)
    setEdit({ key: formKey, positions: next.positions ?? positions, cards: next.cards ?? cards })
  }

  const saveAll = async (): Promise<string | null> => {
    const entries = entriesFromDraft(positions)
    if (entries.length > 0 && !samePositions(positions, draftFromResults(saved))) {
      const response = await client.saveRaceResults({
        championshipId: live.championshipId,
        raceNumber,
        tableNumber: table.tableNumber,
        positions: entries,
      })
      if (!response.ok) return response.error.message
    }
    for (const playerId of changedCardPlayers(cards, live, raceNumber)) {
      const response = await client.saveRaceCards({
        championshipId: live.championshipId,
        raceNumber,
        playerId,
        cardIds: cards[playerId] ?? [],
      })
      if (!response.ok) return response.error.message
    }
    return null
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    let message: string | null
    try {
      message = await saveAll()
    } finally {
      setSaving(false)
    }
    setError(message)
    setConfirmed(message === null)
    onSaved()
  }

  return (
    <Form onSubmit={(event) => void submit(event)} aria-label={`Resultados carrera ${raceNumber} mesa ${table.tableNumber}`}>
      <h2 className="h5">Mesa {table.tableNumber}</h2>
      {table.players.map((player) => {
        const result = saved.find((entry) => entry.playerId === player.playerId)
        const savedCards = live.cards.find(
          (entry) => entry.raceNumber === raceNumber && entry.playerId === player.playerId,
        )
        return (
          <div key={player.playerId} className="mb-3 border-bottom pb-2">
            <Form.Group className="d-flex align-items-center gap-2 mb-2" controlId={`pos-${player.playerId}`}>
              <Form.Label className="mb-0 flex-grow-1">{player.displayName}</Form.Label>
              <Form.Select
                className="w-auto"
                aria-label={`Posición de ${player.displayName}`}
                value={positions[player.playerId] ?? ''}
                onChange={(event) => change({ positions: { ...positions, [player.playerId]: event.target.value } })}
              >
                <option value="">—</option>
                {Array.from({ length: table.players.length }, (_, index) => index + 1).map((position) => (
                  <option key={position} value={position}>
                    {position}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <CardPicker
              playerId={player.playerId}
              playerName={player.displayName}
              catalog={live.cardCatalog}
              selected={cards[player.playerId] ?? []}
              onChange={(cardIds) => change({ cards: { ...cards, [player.playerId]: cardIds } })}
            />
            {showValidation && result !== undefined && (
              <ValidationControl
                live={live}
                raceNumber={raceNumber}
                playerId={player.playerId}
                playerName={player.displayName}
                kind="position"
                tableNumber={result.tableNumber}
                enteredById={result.updatedById}
                validatorIds={result.validatorIds}
                isValidated={result.isValidated}
                viewerId={viewerId}
                names={names}
                onValidated={onSaved}
              />
            )}
            {showValidation && savedCards !== undefined && savedCards.cardIds.length > 0 && (
              <ValidationControl
                live={live}
                raceNumber={raceNumber}
                playerId={player.playerId}
                playerName={player.displayName}
                kind="cards"
                tableNumber={savedCards.tableNumber}
                enteredById={savedCards.updatedById}
                validatorIds={savedCards.validatorIds}
                isValidated={savedCards.isValidated}
                viewerId={viewerId}
                names={names}
                onValidated={onSaved}
              />
            )}
          </div>
        )
      })}
      {error !== null && <Alert variant="danger">{error}</Alert>}
      {confirmed && <Alert variant="success">Resultados guardados.</Alert>}
      {last !== null && (
        <p className="text-muted">
          Guardado por {names.get(last.updatedBy) ?? last.updatedBy} el {formatWhen(last.updatedAt)}
        </p>
      )}
      <Button type="submit" disabled={saving}>
        Guardar resultados
      </Button>
    </Form>
  )
}
