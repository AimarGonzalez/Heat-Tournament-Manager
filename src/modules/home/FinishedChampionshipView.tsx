import { Table } from 'react-bootstrap'
import type { FinishedChampionship, PublicPlayer } from '@shared/api/contract'

type Props = { readonly finished: FinishedChampionship; readonly label?: string }

const names = (players: readonly PublicPlayer[]): string =>
  players.map((player) => player.displayName).join(', ')

export const FinishedChampionshipView = ({ finished, label = 'Último campeonato' }: Props) => (
  <section aria-label={label} className="mb-4">
    <h1>{finished.name}</h1>
    <p className="text-muted">Campeonato terminado</p>
    <section aria-label="Podio" className="mb-3">
      <h2 className="h4">Podio</h2>
      <ol className="list-unstyled">
        <li>Oro: {names(finished.podium.gold)}</li>
        <li>Plata: {names(finished.podium.silver)}</li>
        <li>Bronce: {names(finished.podium.bronze)}</li>
      </ol>
    </section>
    <section aria-label="Clasificación final">
      <h2 className="h4">Clasificación final</h2>
      <Table size="sm" striped>
        <thead>
          <tr>
            <th>Pos.</th>
            <th>Jugador</th>
            <th>Puntos</th>
          </tr>
        </thead>
        <tbody>
          {finished.standings.map(({ player, rank, totalPoints }) => (
            <tr key={player.playerId}>
              <td>{rank}</td>
              <td>{player.displayName}</td>
              <td>{totalPoints}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </section>
  </section>
)
