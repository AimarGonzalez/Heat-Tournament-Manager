import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { ActionBarSlotContext, useActionBarSlot } from './actionBarContext'

const MESSAGE_MS = 5000
const ADMIN_NOTE_ID = 'action-bar-admin-note'

export const ADMIN_ONLY_MESSAGE = 'Solo un administrador puede realizar esta acción'

export type BarAction = {
  readonly id: string
  readonly label: string
  readonly adminOnly?: boolean
  readonly to?: string
  readonly onClick?: () => void
}

type ActionBarProps = {
  readonly actions: readonly BarAction[]
  readonly isAdmin: boolean
  readonly notice?: ReactNode
}

export const ActionBarProvider = ({ children }: { readonly children: ReactNode }) => {
  const [element, setElement] = useState<HTMLElement | null>(null)
  return <ActionBarSlotContext.Provider value={{ element, setElement }}>{children}</ActionBarSlotContext.Provider>
}

export const ActionBarSlot = () => {
  const { setElement } = useActionBarSlot()
  return <div ref={setElement} className="action-bar-slot" />
}

export const ActionBar = ({ actions, isAdmin, notice }: ActionBarProps) => {
  const { element } = useActionBarSlot()
  const [message, setMessage] = useState<string | null>(null)
  const context = `${isAdmin}:${actions.map((action) => action.id).join(',')}`
  const [seenContext, setSeenContext] = useState(context)
  if (seenContext !== context) {
    setSeenContext(context)
    setMessage(null)
  }

  useEffect(() => {
    if (message === null) return
    const timer = window.setTimeout(() => setMessage(null), MESSAGE_MS)
    return () => window.clearTimeout(timer)
  }, [message])

  if (element === null || actions.length === 0 && notice === undefined) return null

  const bar = (
    <nav aria-label="Acciones" className="action-bar px-2 pt-2">
      {message !== null && (
        <div role="alert" className="alert alert-warning py-2 mb-2 d-flex align-items-center gap-2">
          <span className="flex-grow-1">{message}</span>
          <button type="button" className="btn-close" aria-label="Cerrar mensaje" onClick={() => setMessage(null)} />
        </div>
      )}
      <span id={ADMIN_NOTE_ID} className="visually-hidden">
        Solo administradores
      </span>
      {notice !== undefined && <div className="mb-2">{notice}</div>}
      <div className="action-bar-buttons d-flex flex-wrap gap-2">
        {actions.map((action, index) => {
          const variant = index === 0 ? 'primary' : 'outline-secondary'
          const blocked = action.adminOnly === true && !isAdmin
          if (blocked) {
            return (
              <Button
                key={action.id}
                variant={variant}
                className="action-bar-button opacity-75"
                aria-disabled="true"
                aria-describedby={ADMIN_NOTE_ID}
                onClick={() => setMessage(ADMIN_ONLY_MESSAGE)}
              >
                <i className="bi bi-slash-circle me-2" aria-hidden="true" />
                {action.label}
              </Button>
            )
          }
          if (action.to !== undefined) {
            return (
              <Link
                key={action.id}
                to={action.to}
                className={`btn btn-${variant} action-bar-button`}
                onClick={() => setMessage(null)}
              >
                {action.label}
              </Link>
            )
          }
          return (
            <Button
              key={action.id}
              variant={variant}
              className="action-bar-button"
              onClick={() => {
                setMessage(null)
                action.onClick?.()
              }}
            >
              {action.label}
            </Button>
          )
        })}
      </div>
    </nav>
  )
  return createPortal(bar, element)
}
