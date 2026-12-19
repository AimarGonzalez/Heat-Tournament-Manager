import { useContext, useEffect, useState } from 'react'
import { SchedulerContext } from '../../ui'
import { useSession } from './sessionContext'

export const WELCOME_VISIBLE_MS = 2500
export const WELCOME_LEAVE_MS = 300

export const WelcomeToast = () => {
  const { welcome, dismissWelcome } = useSession()
  const scheduler = useContext(SchedulerContext)
  const [leavingId, setLeavingId] = useState<number | null>(null)
  const id = welcome?.id ?? null
  const leaving = id !== null && leavingId === id

  useEffect(() => {
    if (id === null) return
    const cancel = scheduler(
      () => {
        cancel()
        if (leaving) dismissWelcome()
        else setLeavingId(id)
      },
      leaving ? WELCOME_LEAVE_MS : WELCOME_VISIBLE_MS,
    )
    return cancel
  }, [scheduler, id, leaving, dismissWelcome])

  if (welcome === null) return null

  return (
    <div className="welcome-toast-area">
      <div
        role="status"
        className={`welcome-toast bg-success text-white${leaving ? ' welcome-toast-leaving' : ''}`}
      >
        Bienvenida {welcome.name}
      </div>
    </div>
  )
}
