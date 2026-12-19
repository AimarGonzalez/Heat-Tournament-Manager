import { useState } from 'react'
import { Card, Col, Row } from 'react-bootstrap'
import type { LiveChampionship, PublicPlayer } from '@shared/api/contract'
import { PlayerRow } from './PlayerRow'

type Props = {
  readonly live: LiveChampionship
  readonly onMove: (playerId: string, tableNumber: number | null) => void
  readonly onCategory: (playerId: string, category: number | null) => Promise<number | null | undefined>
}

type Group = {
  readonly key: string
  readonly title: string
  readonly tableNumber: number | null
  readonly players: readonly PublicPlayer[]
}

export const TablesBoard = ({ live, onMove, onCategory }: Props) => {
  const [changed, setChanged] = useState<Readonly<Record<string, number | null>>>({})
  const saved = new Map(live.playerCategories.map((entry) => [entry.playerId, entry.category]))
  const categoryOf = (playerId: string): number | null =>
    playerId in changed ? (changed[playerId] ?? null) : (saved.get(playerId) ?? null)
  const groups: readonly Group[] = [
    ...live.tables.map((table) => ({
      key: `table-${table.tableNumber}`,
      title: `Mesa ${table.tableNumber}`,
      tableNumber: table.tableNumber,
      players: table.players,
    })),
    { key: 'bench', title: 'Banquillo', tableNumber: null, players: live.bench },
  ]

  const changeCategory = async (playerId: string, category: number | null) => {
    const saved = await onCategory(playerId, category)
    if (saved !== undefined) setChanged((current) => ({ ...current, [playerId]: saved }))
  }

  return (
    <Row xs={1} md={2} className="g-3">
      {groups.map((group) => (
        <Col key={group.key}>
          <Card aria-label={group.title}>
            <Card.Header>{group.title}</Card.Header>
            <Card.Body>
              {group.players.length === 0 && <span className="text-muted">Vacía</span>}
              {group.players.map((player) => (
                <PlayerRow
                  key={player.playerId}
                  player={player}
                  tableNumber={group.tableNumber}
                  tableCount={live.tableCount}
                  category={categoryOf(player.playerId)}
                  categories={live.categories}
                  onMove={onMove}
                  onCategory={changeCategory}
                />
              ))}
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  )
}
