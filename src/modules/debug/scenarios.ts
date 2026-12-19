import type { GetHomeResponse } from '@shared/api/contract'
import { createMockDataset } from '../../api/mockData'
import type { MockDataset } from '../../api/mockData'
import { mockHome } from '../../api/mockHome'

export type HomeScenario = {
  readonly id: string
  readonly label: string
  readonly home: (now: Date) => GetHomeResponse
}

export type ScenarioGroup = {
  readonly route: string
  readonly scenarios: readonly HomeScenario[]
}

const UPCOMING_ID = 'C0001'

const withChampionships = (
  source: MockDataset,
  keep: (championshipId: string) => boolean,
): MockDataset => ({
  ...source,
  championships: source.championships.filter((championship) => keep(championship.championshipId)),
})

const withLiveClosed = (source: MockDataset): MockDataset => ({
  ...source,
  championships: source.championships.map((championship) =>
    championship.status === 'in_progress' ? { ...championship, status: 'closed' as const } : championship,
  ),
})

const scenario = (
  id: string,
  label: string,
  dataset: (now: Date) => MockDataset,
): HomeScenario => ({ id, label, home: (now) => mockHome(dataset(now), now) })

export const homeScenarios: readonly HomeScenario[] = [
  scenario('none', 'Sin campeonato', (now) => withChampionships(createMockDataset(now), () => false)),
  scenario('upcoming', 'Próximo campeonato', (now) =>
    withChampionships(createMockDataset(now), (id) => id === UPCOMING_ID),
  ),
  scenario('live', 'En curso', (now) =>
    withChampionships(createMockDataset(now), (id) => id !== UPCOMING_ID),
  ),
  scenario('finished', 'Terminado', (now) =>
    withLiveClosed(withChampionships(createMockDataset(now), (id) => id !== UPCOMING_ID)),
  ),
]

export const scenarioGroups: readonly ScenarioGroup[] = [{ route: '/', scenarios: homeScenarios }]

export const scenariosForRoute = (pathname: string): readonly HomeScenario[] =>
  scenarioGroups.find((group) => group.route === pathname)?.scenarios ?? []

export const findHomeScenario = (id: string | null): HomeScenario | null =>
  homeScenarios.find((candidate) => candidate.id === id) ?? null
