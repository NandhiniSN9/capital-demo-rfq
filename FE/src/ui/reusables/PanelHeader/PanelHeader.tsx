import type { ReactNode } from 'react'

interface PanelHeaderProps {
  title: string
  icon?: ReactNode
  children?: ReactNode
}

export default function PanelHeader({ title, icon, children }: PanelHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-terminal-border shrink-0">
      <div className="flex items-center gap-2">
        {icon && <span className="text-accent-cyan">{icon}</span>}
        <h2 className="text-sm font-semibold tracking-wider text-gray-400 uppercase">{title}</h2>
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  )
}
