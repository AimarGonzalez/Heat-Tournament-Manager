import { Form } from 'react-bootstrap'
import type { PublicCard } from '@shared/api/contract'
import { canSelectCard, toggleCard } from './cardState'

type Props = {
  readonly playerId: string
  readonly playerName: string
  readonly catalog: readonly PublicCard[]
  readonly selected: readonly string[]
  readonly onChange: (cardIds: readonly string[]) => void
}

const TYPE_LABEL = { upgrade: 'mejora', sponsor: 'patrocinador' } as const

export const CardPicker = ({ playerId, playerName, catalog, selected, onChange }: Props) => (
  <fieldset className="mb-3">
    <legend className="fs-6">Cartas de {playerName}</legend>
    <div className="d-flex flex-wrap gap-3">
      {catalog.map((card) => (
        <Form.Check
          key={card.cardId}
          type="checkbox"
          id={`card-${playerId}-${card.cardId}`}
          label={`${card.name} (${TYPE_LABEL[card.type]})`}
          aria-label={`${card.name} de ${playerName}`}
          checked={selected.includes(card.cardId)}
          disabled={!canSelectCard(selected, card.cardId, catalog)}
          onChange={() => onChange(toggleCard(selected, card.cardId))}
        />
      ))}
    </div>
  </fieldset>
)
