import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ActionBarProvider, BottomStack } from '.'

describe('BottomStack with ResizeObserver', () => {
  const callbacks: Array<() => void> = []
  const disconnect = vi.fn()

  beforeEach(() => {
    callbacks.length = 0
    disconnect.mockClear()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          callbacks.push(callback)
        }
        observe() {}
        disconnect = disconnect
      },
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('updates the reserved space when the stack is resized and disconnects on unmount', () => {
    const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(50)
    const { unmount } = render(
      <MemoryRouter>
        <ActionBarProvider>
          <BottomStack />
        </ActionBarProvider>
      </MemoryRouter>,
    )
    expect(document.body.style.paddingBottom).toBe('50px')

    height.mockReturnValue(110)
    callbacks.forEach((callback) => callback())
    expect(document.body.style.paddingBottom).toBe('110px')

    unmount()
    expect(disconnect).toHaveBeenCalled()
    expect(document.body.style.paddingBottom).toBe('')
  })
})
