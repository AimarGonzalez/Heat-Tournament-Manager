import { Table } from 'react-bootstrap'
import type { LiveChampionship } from '@shared/api/contract'
import { groupResultsByRace, playerNames } from './groupResults'

type Props = { readonly live: LiveChampionship }

export const RaceResults = ({ live }: Props) => {
  const names = playerNames(live)
  const races = groupResultsByRace(live.results)
  return (
    <section aria-label="Resultados por carrera" className="mb-4">
      <h2 className="h4">Resultados por carrera</h2>
      {races.length === 0 && <p className="text-muted">Todavía no hay resultados.</p>}
      {races.map((race) => (
        <div key={race.raceNumber} aria-label={`Carrera ${race.raceNumber}`} className="mb-3">
          <h3 className="h5">Carrera {race.raceNumber}</h3>
          {race.tables.map((table) => (
            <Table size="sm" key={table.tableNumber} aria-label={`Carrera ${race.raceNumber} mesa ${table.tableNumber}`}>
              <caption className="caption-top">Mesa {table.tableNumber}</caption>
              <thead>
                <tr>
                  <th>Posición</th>
                  <th>Jugador</th>
                  <th>Puntos</th>
                </tr>
              </thead>
              <tbody>
                {table.results.map((result) => (
                  <tr key={result.playerId}>
                    <td>{result.position}</td>
                    <td>{names.get(result.playerId) ?? result.playerId}</td>
                    <td>{result.points}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ))}
        </div>
      ))}
    </section>
  )
}
