import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ActionBar, ActionBarProvider, ADMIN_ONLY_MESSAGE, BottomStack } from '.'
import type { BarAction } from '.'

const renderBar = (actions: readonly BarAction[], isAdmin = false, withSlot = true) => {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <ActionBarProvider>
        {withSlot && <BottomStack />}
        <ActionBar actions={actions} isAdmin={isAdmin} />
      </ActionBarProvider>
    </MemoryRouter>,
  )
  return user
}

describe('ActionBar', () => {
  it('renders the actions with the primary one first and highlighted', () => {
    renderBar([
      { id: 'a', label: 'Principal', to: '/x' },
      { id: 'b', label: 'Secundaria', onClick: () => {} },
    ])

    const [first, second] = Array.from(screen.getByRole('navigation', { name: 'Acciones' }).querySelectorAll('a, button'))
    expect(first).toHaveTextContent('Principal')
    expect(first).toHaveClass('btn-primary')
    expect(second).toHaveTextContent('Secundaria')
    expect(second).not.toHaveClass('btn-primary')
  })

  it('renders a link action as a link and calls onClick for a button action', async () => {
    const onClick = vi.fn()
    const user = renderBar([
      { id: 'a', label: 'Ir', to: '/destino' },
      { id: 'b', label: 'Hacer', onClick },
    ])

    expect(screen.getByRole('link', { name: 'Ir' })).toHaveAttribute('href', '/destino')
    await user.click(screen.getByRole('button', { name: 'Hacer' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('shows an admin-only action with a prohibition symbol to a non-admin and explains on press without calling it', async () => {
    const onClick = vi.fn()
    const user = renderBar([{ id: 'a', label: 'Iniciar', adminOnly: true, onClick }])
    const button = screen.getByRole('button', { name: 'Iniciar' })

    expect(button.querySelector('.bi-slash-circle')).not.toBeNull()
    await user.click(button)

    expect(screen.getByRole('alert')).toHaveTextContent(ADMIN_ONLY_MESSAGE)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('runs an admin-only action for an admin with no prohibition symbol', async () => {
    const onClick = vi.fn()
    const user = renderBar([{ id: 'a', label: 'Iniciar', adminOnly: true, onClick }], true)
    const button = screen.getByRole('button', { name: 'Iniciar' })

    expect(button.querySelector('.bi-slash-circle')).toBeNull()
    await user.click(button)

    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('clears the message when isAdmin flips', async () => {
    const user = userEvent.setup()
    const actions: readonly BarAction[] = [{ id: 'a', label: 'Iniciar', adminOnly: true, onClick: () => {} }]
    const tree = (isAdmin: boolean) => (
      <MemoryRouter>
        <ActionBarProvider>
          <BottomStack />
          <ActionBar actions={actions} isAdmin={isAdmin} />
        </ActionBarProvider>
      </MemoryRouter>
    )
    const { rerender } = render(tree(false))
    await user.click(screen.getByRole('button', { name: 'Iniciar' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()

    rerender(tree(true))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    rerender(tree(false))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('dismisses the message with the close button and describes the blocked button', async () => {
    const user = renderBar([{ id: 'a', label: 'Iniciar', adminOnly: true }])
    const button = screen.getByRole('button', { name: 'Iniciar' })

    expect(button).toHaveAccessibleDescription('Solo administradores')
    await user.click(button)
    await user.click(screen.getByRole('button', { name: 'Cerrar mensaje' }))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('clears the message by itself after a while', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = renderBar([{ id: 'a', label: 'Iniciar', adminOnly: true }])
    await user.click(screen.getByRole('button', { name: 'Iniciar' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(6000))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    vi.useRealTimers()
  })

  it('stacks two bars in the same slot', () => {
    render(
      <MemoryRouter>
        <ActionBarProvider>
          <BottomStack />
          <ActionBar actions={[{ id: 'a', label: 'Uno', to: '/1' }]} isAdmin={false} />
          <ActionBar actions={[{ id: 'b', label: 'Dos', to: '/2' }]} isAdmin={false} />
        </ActionBarProvider>
      </MemoryRouter>,
    )

    expect(screen.getAllByRole('navigation', { name: 'Acciones' })).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Uno' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Dos' })).toBeInTheDocument()
  })

  it('renders nothing without actions', () => {
    renderBar([])

    expect(screen.queryByRole('navigation', { name: 'Acciones' })).not.toBeInTheDocument()
  })

  it('renders nothing without a slot', () => {
    renderBar([{ id: 'a', label: 'Ir', to: '/x' }], false, false)

    expect(screen.queryByRole('link', { name: 'Ir' })).not.toBeInTheDocument()
  })
})

describe('BottomStack space reservation', () => {
  afterEach(() => vi.restoreAllMocks())

  it('reserves the whole stack height and releases it on unmount', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(120)
    renderBar([{ id: 'a', label: 'Ir', to: '/x' }])

    expect(document.body.style.paddingBottom).toBe('120px')

    cleanup()

    expect(document.body.style.paddingBottom).toBe('')
  })

  it('places the action bar above the debug panel inside the same fixed stack', () => {
    render(
      <MemoryRouter>
        <ActionBarProvider>
          <BottomStack>
            <aside aria-label="debug" />
          </BottomStack>
          <ActionBar actions={[{ id: 'a', label: 'Ir', to: '/x' }]} isAdmin={false} />
        </ActionBarProvider>
      </MemoryRouter>,
    )

    const nav = screen.getByRole('navigation', { name: 'Acciones' })
    const debug = screen.getByLabelText('debug')

    expect(nav.compareDocumentPosition(debug) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(debug.parentElement).toHaveClass('bottom-stack', 'position-fixed', 'bottom-0')
  })
})
