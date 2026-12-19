import { FIXED_NOW } from '../../testing/clock'
import { findHomeScenario, homeScenarios, scenariosForRoute } from './scenarios'

const homeOf = (id: string) => {
  const scenario = findHomeScenario(id)
  if (scenario === null) throw new Error(`Unknown scenario ${id}`)
  return scenario.home(FIXED_NOW)
}

describe('Home scenarios', () => {
  it('has no championship at all for "none"', () => {
    const home = homeOf('none')

    expect(home.live).toBeNull()
    expect(home.championship).toBeNull()
    expect(home.lastFinished).toBeNull()
  })

  it('has an upcoming championship and nothing live for "upcoming"', () => {
    const home = homeOf('upcoming')

    expect(home.live).toBeNull()
    expect(home.championship?.name).toBe('Campeonato de Primavera')
  })

  it('has a live championship for "live"', () => {
    expect(homeOf('live').live).not.toBeNull()
  })

  it('has a last finished championship and no next one for "finished"', () => {
    const home = homeOf('finished')

    expect(home.live).toBeNull()
    expect(home.championship).toBeNull()
    expect(home.lastFinished).not.toBeNull()
  })

  it('builds the same fixture for the same clock', () => {
    expect(homeOf('live')).toEqual(homeOf('live'))
  })

  it('offers the scenarios only on the home route', () => {
    expect(scenariosForRoute('/')).toBe(homeScenarios)
    expect(scenariosForRoute('/mesas')).toEqual([])
  })

  it('has unique ids', () => {
    const ids = homeScenarios.map((scenario) => scenario.id)

    expect(new Set(ids).size).toBe(ids.length)
  })
})
