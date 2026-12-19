import type { LiveChampionship } from '@shared/api/contract'
import { playerNames } from './groupResults'

type Props = { readonly live: LiveChampionship }

export const CurrentCards = ({ live }: Props) => {
  const names = playerNames(live)
  const cardNames = new Map(live.cardCatalog.map((card) => [card.cardId, card.name]))
  const withCards = live.currentCards.filter((entry) => entry.cardIds.length > 0)
  return (
    <section aria-label="Cartas actuales" className="mb-4">
      <h2 className="h4">Cartas actuales</h2>
      {withCards.length === 0 ? (
        <p className="text-muted">Todavía no hay cartas guardadas.</p>
      ) : (
        <ul>
          {withCards.map((entry) => (
            <li key={entry.playerId}>
              <strong>{names.get(entry.playerId) ?? entry.playerId}</strong>:{' '}
              {entry.cardIds.map((cardId) => cardNames.get(cardId) ?? cardId).join(', ')}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
