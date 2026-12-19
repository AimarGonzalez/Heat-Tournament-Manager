import { createContext, useContext } from 'react'
import type { HomeScenario } from './scenarios'

export type ScenarioContextValue = {
  readonly scenarioId: string | null
  readonly scenario: HomeScenario | null
  readonly setScenarioId: (id: string | null) => void
}

export const ScenarioContext = createContext<ScenarioContextValue | null>(null)

export const useScenario = (): ScenarioContextValue => {
  const value = useContext(ScenarioContext)
  if (value === null) throw new Error('useScenario must be used inside ScenarioProvider')
  return value
}
