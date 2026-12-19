import { useState } from 'react'
import { Alert, Badge, Button } from 'react-bootstrap'
import type { LiveChampionship } from '@shared/api/contract'
import { useApiRuntime } from '../../api'
import { canOfferValidation } from './validationOptions'

type Props = {
  readonly live: LiveChampionship
  readonly raceNumber: number
  readonly playerId: string
  readonly playerName: string
  readonly kind: 'position' | 'cards'
  readonly tableNumber: number | null
  readonly enteredById: string
  readonly validatorIds: readonly string[]
  readonly isValidated: boolean
  readonly viewerId: string
  readonly names: ReadonlyMap<string, string>
  readonly onValidated: () => void
}

const KIND_LABEL = { position: 'posición', cards: 'cartas' } as const

export const ValidationControl = ({
  live,
  raceNumber,
  playerId,
  playerName,
  kind,
  tableNumber,
  enteredById,
  validatorIds,
  isValidated,
  viewerId,
  names,
  onValidated,
}: Props) => {
  const { client } = useApiRuntime()
  const [error, setError] = useState<string | null>(null)
  const label = KIND_LABEL[kind]
  const offered = canOfferValidation(live, viewerId, { playerId, tableNumber, enteredById, validatorIds })

  const validate = async () => {
    const response = await client.validate({ championshipId: live.championshipId, raceNumber, playerId, kind })
    if (response.ok) {
      setError(null)
      onValidated()
    } else setError(response.error.message)
  }

  return (
    <div className="d-flex flex-wrap align-items-center gap-2 small" aria-label={`Validación de ${label} de ${playerName}`}>
      <span>Validación de {label}:</span>
      {isValidated && <Badge bg="success">validado</Badge>}
      <span className="text-muted">
        {validatorIds.length === 0
          ? 'nadie ha validado todavía'
          : `validado por ${validatorIds.map((id) => names.get(id) ?? id).join(', ')}`}
      </span>
      {offered && (
        <Button type="button" size="sm" variant="outline-success" onClick={() => void validate()}>
          Validar {label} de {playerName}
        </Button>
      )}
      {error !== null && (
        <Alert variant="danger" className="mb-0 py-1 w-100">
          {error}
        </Alert>
      )}
    </div>
  )
}
