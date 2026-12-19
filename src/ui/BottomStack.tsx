import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { ActionBarSlot } from './ActionBar'

export const BottomStack = ({ children }: { readonly children?: ReactNode }) => {
  const stack = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = stack.current
    if (element === null) return
    const reserveSpace = () => {
      document.body.style.paddingBottom = `${element.offsetHeight}px`
    }
    reserveSpace()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(reserveSpace)
    observer?.observe(element)
    return () => {
      observer?.disconnect()
      document.body.style.paddingBottom = ''
    }
  }, [])

  return (
    <div ref={stack} className="bottom-stack position-fixed bottom-0 start-0 end-0">
      <ActionBarSlot />
      {children}
    </div>
  )
}
