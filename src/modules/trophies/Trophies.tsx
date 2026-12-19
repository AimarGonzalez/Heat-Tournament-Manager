import { useCallback, useState } from 'react'
import { Form, Table } from 'react-bootstrap'
import type { GetTrophyRoomResponse } from '@shared/api/contract'
import { useApiQuery, useApiRuntime } from '../../api'
import { QueryView } from '../../ui'

type RoomProps = {
  readonly room: GetTrophyRoomResponse
  readonly onSeason: (seasonId: string) => void
}

const TrophyRoom = ({ room, onSeason }: RoomProps) => (
  <>
    <Form.Group controlId="season-select" className="mb-3 w-auto">
      <Form.Label>Temporada</Form.Label>
      <Form.Select value={room.season?.seasonId ?? ''} onChange={(event) => onSeason(event.target.value)}>
        {room.seasons.map((season) => (
          <option key={season.seasonId} value={season.seasonId}>
            {season.name}
          </option>
        ))}
      </Form.Select>
    </Form.Group>
    {room.entries.length === 0 ? (
      <p className="text-muted">Todavía no hay trofeos en esta temporada.</p>
    ) : (
      <Table size="sm" striped aria-label="Sala de trofeos">
        <thead>
          <tr>
            <th>Jugador</th>
            <th>Oros</th>
            <th>Platas</th>
            <th>Bronces</th>
            <th>Puntos</th>
          </tr>
        </thead>
        <tbody>
          {room.entries.map(({ player, gold, silver, bronze, seasonPoints }) => (
            <tr key={player.playerId}>
              <td>{player.displayName}</td>
              <td>{gold}</td>
              <td>{silver}</td>
              <td>{bronze}</td>
              <td>{seasonPoints}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    )}
  </>
)

export const Trophies = () => {
  const { client } = useApiRuntime()
  const [seasonId, setSeasonId] = useState<string | null>(null)
  const fetcher = useCallback(
    () => client.getTrophyRoom(seasonId === null ? {} : { seasonId }),
    [client, seasonId],
  )
  const query = useApiQuery(fetcher)
  return (
    <>
      <h1>Sala de trofeos</h1>
      <QueryView query={query}>{(room) => <TrophyRoom room={room} onSeason={setSeasonId} />}</QueryView>
    </>
  )
}
