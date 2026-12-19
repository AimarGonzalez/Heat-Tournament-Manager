import { Card, Col, Row } from 'react-bootstrap'
import type { LiveTable } from '@shared/api/contract'

type Props = { readonly tables: readonly LiveTable[] }

export const LiveTables = ({ tables }: Props) => (
  <section aria-label="Mesas" className="mb-4">
    <h2 className="h4">Mesas</h2>
    <Row xs={1} md={2} className="g-3">
      {tables.map((table) => (
        <Col key={table.tableNumber}>
          <Card aria-label={`Mesa ${table.tableNumber}`}>
            <Card.Header>Mesa {table.tableNumber}</Card.Header>
            <Card.Body>
              {table.players.length === 0 ? (
                <span className="text-muted">Sin jugadores</span>
              ) : (
                <ul className="mb-0">
                  {table.players.map((player) => (
                    <li key={player.playerId}>{player.displayName}</li>
                  ))}
                </ul>
              )}
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  </section>
)
