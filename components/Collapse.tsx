import type { ReactNode } from 'react'

interface Props {
  open: boolean
  children: ReactNode
  className?: string
}

/**
 * Animates its children open and closed by height. The children stay mounted so
 * closing can animate too; `inert` keeps them out of the tab order while shut.
 */
export default function Collapse({ open, children, className = '' }: Props) {
  return (
    <div
      inert={!open}
      className={`grid transition-[grid-template-rows,opacity] ease-smooth ${
        open ? 'grid-rows-[1fr] opacity-100 duration-[450ms]' : 'grid-rows-[0fr] opacity-0 duration-300'
      } ${className}`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}
