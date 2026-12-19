import { Form } from 'react-bootstrap'
import type { PublicCategory, PublicPlayer } from '@shared/api/contract'

const BENCH = 'bench'

type Props = {
  readonly player: PublicPlayer
  readonly tableNumber: number | null
  readonly tableCount: number
  readonly category: number | null
  readonly categories: readonly PublicCategory[]
  readonly onMove: (playerId: string, tableNumber: number | null) => void
  readonly onCategory: (playerId: string, category: number | null) => void
}

export const PlayerRow = ({ player, tableNumber, tableCount, category, categories, onMove, onCategory }: Props) => (
  <div className="d-flex align-items-center gap-2 mb-2">
    <span className="flex-grow-1">{player.displayName}</span>
    <Form.Select
      size="sm"
      className="w-auto"
      aria-label={`Mover a ${player.displayName}`}
      value={tableNumber === null ? BENCH : String(tableNumber)}
      onChange={(event) => onMove(player.playerId, event.target.value === BENCH ? null : Number(event.target.value))}
    >
      <option value={BENCH}>Banquillo</option>
      {Array.from({ length: tableCount }, (_, index) => index + 1).map((number) => (
        <option key={number} value={number}>
          Mesa {number}
        </option>
      ))}
    </Form.Select>
    <Form.Select
      size="sm"
      className="w-auto"
      aria-label={`Categoría de ${player.displayName}`}
      value={category === null ? '' : String(category)}
      onChange={(event) => onCategory(player.playerId, event.target.value === '' ? null : Number(event.target.value))}
    >
      <option value="">Categoría…</option>
      {categories.map((choice) => (
        <option key={choice.category} value={choice.category}>
          {choice.name}
        </option>
      ))}
    </Form.Select>
  </div>
)
