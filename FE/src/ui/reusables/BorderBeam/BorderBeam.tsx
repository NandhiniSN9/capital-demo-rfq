interface BorderBeamProps {
  className?: string
  size?: number
  duration?: number
  borderWidth?: number
  colorFrom?: string
  colorTo?: string
  delay?: number
  visible?: boolean
}

export function BorderBeam({
  className = '',
  size = 200,
  duration = 3,
  borderWidth = 1.5,
  colorFrom = '#ffaa40',
  colorTo = '#9c40ff',
  delay = 0,
  visible = true,
}: BorderBeamProps) {
  return (
    <div
      className={`border-beam-effect pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 ${className}`}
      style={
        {
          '--beam-width': `${size}px`,
          '--beam-duration': `${duration}s`,
          '--beam-border': `${borderWidth}px`,
          '--beam-from': colorFrom,
          '--beam-to': colorTo,
          '--beam-delay': `${delay}s`,
          opacity: visible ? 1 : 0,
        } as React.CSSProperties
      }
    />
  )
}
