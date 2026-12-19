import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApiQuery, useApiRuntime } from '../../api'
import { QueryView } from '../../ui'
import { FinishedChampionshipView } from '../home'

export const ChampionshipDetail = () => {
  const { championshipId = '' } = useParams()
  const { client } = useApiRuntime()
  const fetcher = useCallback(() => client.getChampionship({ championshipId }), [client, championshipId])
  const query = useApiQuery(fetcher)
  return (
    <>
      <Link to="/historial">← Volver al historial</Link>
      <QueryView query={query}>
        {({ finished }) => <FinishedChampionshipView finished={finished} label="Campeonato terminado" />}
      </QueryView>
    </>
  )
}
