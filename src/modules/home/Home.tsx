import { useCallback, useState } from 'react'
import { Alert } from 'react-bootstrap'
import { useLocation } from 'react-router-dom'
import type { GetHomeResponse } from '@shared/api/contract'
import { ActionBar, QueryView } from '../../ui'
import type { BarAction } from '../../ui'
import { StartChampionship } from '../admin'
import { DebugTools } from '../debug'
import { sessionOf, useSession } from '../identity'
import { LiveChampionshipView, useHome } from '../live'
import { useApiQuery, useApiRuntime } from '../../api'
import { PaymentNotice } from '../registration'
import { ChampionshipDates } from './ChampionshipDates'
import { CountdownBanner } from './CountdownBanner'
import { FinishedChampionshipView } from './FinishedChampionshipView'
import { RegisteredPlayers } from './RegisteredPlayers'

const REGISTER_ACTION: BarAction = { id: 'register', label: 'Inscribirse', to: '/inscripcion' }

type UpcomingProps = {
  readonly home: GetHomeResponse
  readonly playerId: string | null
  readonly isAdmin: boolean
  readonly onChanged: () => void
}

const Upcoming = ({ home, playerId, isAdmin, onChanged }: UpcomingProps) => {
  const { championship, registeredPlayers, lastFinished } = home
  const [starting, setStarting] = useState(false)
  const { client } = useApiRuntime()
  const locationKey = useLocation().key
  const championshipId = championship?.championshipId
  const registrationFetcher = useCallback(
    () => client.getMyRegistration({ championshipId: championshipId ?? '' }),
    [client, championshipId],
  )
  const registration = useApiQuery(registrationFetcher, locationKey, playerId !== null && championshipId !== undefined)
  if (starting && !isAdmin) setStarting(false)
  if (championship === null) {
    return (
      <>
        {lastFinished !== null && <FinishedChampionshipView finished={lastFinished} />}
        <Alert variant="info">Todavía no hay un próximo campeonato.</Alert>
      </>
    )
  }
  const listed = playerId !== null && registeredPlayers.some((player) => player.playerId === playerId)
  const known = registration.status === 'ready' && registration.data.registered ? registration.data : null
  const myRegistration = known ?? (listed ? { paid: false } : null)
  const checking = playerId !== null && myRegistration === null && registration.status === 'loading'
  const startAction: readonly BarAction[] =
    championship.status === 'published' && isAdmin
      ? [{ id: 'start-championship', label: 'Iniciar campeonato', adminOnly: true, onClick: () => setStarting(true) }]
      : []
  const actions: readonly BarAction[] =
    myRegistration !== null || checking ? startAction : [REGISTER_ACTION, ...startAction]
  return (
    <section aria-label="Próximo campeonato">
      <h1>{championship.name}</h1>
      <ChampionshipDates dates={championship.dates} />
      <CountdownBanner dates={championship.dates} />
      <ActionBar
        actions={actions}
        isAdmin={isAdmin}
        notice={myRegistration === null ? undefined : <PaymentNotice paid={myRegistration.paid === true} />}
      />
      {starting && isAdmin && (
        <StartChampionship
          championshipId={championship.championshipId}
          onStarted={onChanged}
          onClose={() => setStarting(false)}
        />
      )}
      <RegisteredPlayers players={registeredPlayers} />
    </section>
  )
}

export const Home = () => {
  const { query, refresh } = useHome()
  const { state } = useSession()
  const session = sessionOf(state)

  return (
    <QueryView query={query}>
      {(home) => (
        <>
          {home.live !== null && <LiveChampionshipView live={home.live} />}
          {home.live === null && (
            <Upcoming home={home} playerId={session?.player.playerId ?? null} isAdmin={session?.isAdmin === true} onChanged={refresh} />
          )}
          <DebugTools onGenerated={refresh} />
        </>
      )}
    </QueryView>
  )
}
