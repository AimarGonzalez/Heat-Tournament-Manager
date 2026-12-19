import { ListGroup } from 'react-bootstrap'
import type { PublicPlayer } from '@shared/api/contract'
import { PlayerAvatar } from '../../ui'

type Props = { readonly players: readonly PublicPlayer[] }

export const RegisteredPlayers = ({ players }: Props) => (
  <section aria-label="Inscritos">
    <h2 className="h5">Inscritos ({players.length})</h2>
    {players.length === 0 ? (
      <p>Todavía no hay inscritos.</p>
    ) : (
      <ListGroup>
        {players.map((player) => (
          <ListGroup.Item key={player.playerId} className="d-flex align-items-center gap-2">
            <PlayerAvatar url={player.avatarUrl} />
            <span>
              {player.displayName}
              {player.alias.trim() !== '' && <span className="text-muted"> ({player.name})</span>}
            </span>
          </ListGroup.Item>
        ))}
      </ListGroup>
    )}
  </section>
)
