import { useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Button, Form } from 'react-bootstrap'
import { useLocation } from 'react-router-dom'
import { useDebug } from './debugContext'
import { useScenario } from './scenarioContext'
import { scenariosForRoute } from './scenarios'

const REAL_OPTION = 'real'
const DRAG_THRESHOLD_PX = 24
const BODY_ID = 'dev-panel-body'

export const DevPanel = () => {
  const { debug } = useDebug()
  const { scenarioId, setScenarioId } = useScenario()
  const { pathname } = useLocation()
  const scenarios = scenariosForRoute(pathname)
  const [open, setOpen] = useState(false)
  const dragStartY = useRef<number | null>(null)
  const dragged = useRef(false)

  if (!debug) return null

  const options = [REAL_OPTION, ...scenarios.map((candidate) => candidate.id)]
  const index = Math.max(options.indexOf(scenarioId ?? REAL_OPTION), 0)
  const select = (id: string | undefined) => {
    if (id !== undefined) setScenarioId(id === REAL_OPTION ? null : id)
  }

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    dragStartY.current = event.clientY
    dragged.current = false
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }
  const onPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const start = dragStartY.current
    dragStartY.current = null
    if (start === null) return
    const delta = event.clientY - start
    if (Math.abs(delta) < DRAG_THRESHOLD_PX) return
    dragged.current = true
    setOpen(delta < 0)
  }
  const onClick = () => {
    if (dragged.current) {
      dragged.current = false
      return
    }
    setOpen((current) => !current)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowUp') setOpen(true)
    if (event.key === 'ArrowDown') setOpen(false)
  }

  return (
    <aside
      aria-label="Herramientas de desarrollo"
      className={`bg-dark text-light border-top border-warning shadow dev-panel${
        open ? ' dev-panel-open' : ''
      }`}
    >
      <button
        type="button"
        className="dev-panel-handle"
        aria-label={open ? 'Plegar panel' : 'Desplegar panel'}
        aria-expanded={open}
        aria-controls={BODY_ID}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          dragStartY.current = null
          dragged.current = false
        }}
        onClick={onClick}
        onKeyDown={onKeyDown}
      >
        <i className={`bi ${open ? 'bi-chevron-bar-down' : 'bi-chevron-bar-up'}`} aria-hidden="true" />
      </button>
      {open && (
        <div id={BODY_ID} className="dev-panel-body px-3 pb-2">
          {scenarios.length === 0 ? (
            <span>Sin escenarios en esta vista</span>
          ) : (
            <div className="d-flex align-items-center gap-2">
              <Button
                variant="outline-light"
                className="dev-panel-touch"
                aria-label="Escenario anterior"
                disabled={index === 0}
                onClick={() => select(options[index - 1])}
              >
                <i className="bi bi-chevron-left" aria-hidden="true" />
              </Button>
              <Form.Select
                aria-label="Escenario"
                className="dev-panel-touch flex-grow-1"
                value={scenarioId ?? REAL_OPTION}
                onChange={(event) => select(event.target.value)}
              >
                <option value={REAL_OPTION}>Real (API)</option>
                {scenarios.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.label}
                  </option>
                ))}
              </Form.Select>
              <Button
                variant="outline-light"
                className="dev-panel-touch"
                aria-label="Escenario siguiente"
                disabled={index === options.length - 1}
                onClick={() => select(options[index + 1])}
              >
                <i className="bi bi-chevron-right" aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      )}
    </aside>
  )
}
