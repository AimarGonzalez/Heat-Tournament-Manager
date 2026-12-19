import { createContext, useContext } from 'react'

export type ActionBarSlot = {
  readonly element: HTMLElement | null
  readonly setElement: (element: HTMLElement | null) => void
}

export const ActionBarSlotContext = createContext<ActionBarSlot>({ element: null, setElement: () => {} })

export const useActionBarSlot = (): ActionBarSlot => useContext(ActionBarSlotContext)
