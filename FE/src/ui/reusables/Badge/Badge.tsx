import { clsx } from 'clsx'

const variants: Record<string, string> = {
  WON: 'bg-accent-profit/15 text-accent-profit border-accent-profit/30',
  LOST: 'bg-accent-loss/15 text-accent-loss border-accent-loss/30',
  PENDING: 'bg-accent-warning/15 text-accent-warning border-accent-warning/30',
  CANCELLED: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  DONE: 'bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30',
  HIGH: 'bg-accent-profit/15 text-accent-profit border-accent-profit/30',
  MEDIUM: 'bg-accent-warning/15 text-accent-warning border-accent-warning/30',
  LOW: 'bg-accent-loss/15 text-accent-loss border-accent-loss/30',
  BUY: 'bg-accent-primary/15 text-accent-primary border-accent-primary/30',
  SELL: 'bg-accent-ai/15 text-accent-ai border-accent-ai/30',
}

interface BadgeProps {
  value: string
  label?: string
  className?: string
}

export default function Badge({ value, label, className }: BadgeProps) {
  return (
    <span className={clsx(
      'inline-flex items-center justify-center min-w-[5.5rem] px-2 py-0.5 text-xs font-semibold rounded border font-mono uppercase tracking-wider',
      variants[value] || 'bg-gray-500/15 text-gray-400 border-gray-500/30',
      className,
    )}>
      {label || value}
    </span>
  )
}
