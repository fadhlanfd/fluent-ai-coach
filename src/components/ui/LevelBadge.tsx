import { tierOf, type CEFR } from '../../types'
import { cn } from '../../lib/utils'

const TONE = {
  beginner: 'bg-sky-500/10 text-sky-600 ring-sky-500/20 dark:text-sky-400',
  intermediate: 'bg-violet-500/10 text-violet-600 ring-violet-500/20 dark:text-violet-400',
  advanced: 'bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:text-amber-400',
}

export function LevelBadge({ level, className }: { level: CEFR; className?: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-bold ring-1 ring-inset', TONE[tierOf(level)], className)}>
      {level}
    </span>
  )
}
