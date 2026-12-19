import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useDebug } from './debugContext'
import { ScenarioContext } from './scenarioContext'
import type { ScenarioContextValue } from './scenarioContext'
import { findHomeScenario } from './scenarios'

const KEY = 'heat.scenario'

type Props = { readonly storage: Storage; readonly children: ReactNode }

export const ScenarioProvider = ({ storage, children }: Props) => {
  const { debug } = useDebug()
  const [stored, setStored] = useState<string | null>(() => {
    const saved = storage.getItem(KEY)
    return findHomeScenario(saved) === null ? null : saved
  })

  if (!debug && stored !== null) setStored(null)

  useEffect(() => {
    if (debug && stored !== null) storage.setItem(KEY, stored)
    else storage.removeItem(KEY)
  }, [debug, stored, storage])

  const scenario = debug ? findHomeScenario(stored) : null
  const value = useMemo<ScenarioContextValue>(
    () => ({ scenarioId: scenario?.id ?? null, scenario, setScenarioId: setStored }),
    [scenario],
  )
  return <ScenarioContext.Provider value={value}>{children}</ScenarioContext.Provider>
}
