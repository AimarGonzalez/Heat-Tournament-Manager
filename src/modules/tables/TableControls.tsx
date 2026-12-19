import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Form } from 'react-bootstrap'
import type { AssignTablesMode } from '@shared/api/contract'

type Props = {
  readonly tableCount: number
  readonly onSetTableCount: (tableCount: number) => void
  readonly onAssign: (mode: AssignTablesMode) => void
  readonly onEmpty: () => void
}

export const TableControls = ({ tableCount, onSetTableCount, onAssign, onEmpty }: Props) => {
  const [draft, setDraft] = useState<string | null>(null)
  const value = draft ?? String(tableCount)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSetTableCount(Number(value))
    setDraft(null)
  }

  return (
    <div className="d-flex flex-wrap align-items-end gap-3 mb-4">
      <Form onSubmit={submit} className="d-flex align-items-end gap-2">
        <Form.Group controlId="table-count">
          <Form.Label>Número de mesas</Form.Label>
          <Form.Control type="number" value={value} onChange={(event) => setDraft(event.target.value)} />
        </Form.Group>
        <Button type="submit" variant="secondary">
          Guardar mesas
        </Button>
      </Form>
      <Button onClick={() => onAssign('category')}>Asignar por categoría</Button>
      <Button onClick={() => onAssign('random')}>Asignar aleatoriamente</Button>
      <Button variant="outline-danger" onClick={onEmpty}>
        Vaciar mesas
      </Button>
    </div>
  )
}
