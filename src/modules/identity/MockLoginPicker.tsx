import { Form } from 'react-bootstrap'
import type { MockLoginUser } from '../../api/mockData'

type Props = {
  readonly users: readonly MockLoginUser[]
  readonly onSelect: (idToken: string) => void
}

export const MockLoginPicker = ({ users, onSelect }: Props) => (
  <Form.Select
    size="sm"
    aria-label="Entrar como…"
    value=""
    onChange={(event) => {
      if (event.target.value !== '') onSelect(event.target.value)
    }}
  >
    <option value="">Entrar como…</option>
    {users.map((user) => (
      <option key={user.idToken} value={user.idToken}>
        {user.label}
      </option>
    ))}
  </Form.Select>
)
