import { Table } from 'react-bootstrap'
import type { LiveStanding } from '@shared/api/contract'

type Props = { readonly standings: readonly LiveStanding[] }

export const Standings = ({ standings }: Props) => (
  <section aria-label="Clasificación" className="mb-4">
    <h2 className="h4">Clasificación</h2>
    <Table size="sm" striped>
      <thead>
        <tr>
          <th>Pos.</th>
          <th>Jugador</th>
          <th>Puntos</th>
        </tr>
      </thead>
      <tbody>
        {standings.map(({ player, rank, totalPoints }) => (
          <tr key={player.playerId}>
            <td>{rank}</td>
            <td>{player.displayName}</td>
            <td>{totalPoints}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  </section>
)
