import { Snail, Square, Volume2 } from 'lucide-react'
import { useSpeak } from '../../hooks/useSpeak'
import { ttsSupported } from '../../lib/speech'
import { cn } from '../../lib/utils'

interface Props {
  text: string
  id: string
  slow?: boolean
  className?: string
  size?: 'sm' | 'md'
  label?: string
}

/** Plays `text` with TTS; shows a stop icon while this id is speaking. `slow` plays at 0.75x. */
export function SpeakButton({ text, id, slow, className, size = 'sm', label }: Props) {
  const { say, speakingId } = useSpeak()
  if (!ttsSupported) return null
  const key = slow ? `${id}:slow` : id
  const active = speakingId === key
  const Icon = active ? Square : slow ? Snail : Volume2
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        say(text, { id: key, rate: slow ? 0.75 : undefined })
      }}
      className={cn(
        'inline-flex items-center gap-1 rounded-lg font-medium transition active:scale-95',
        size === 'sm' ? 'h-7 px-1.5 text-xs' : 'h-9 px-2.5 text-sm',
        active
          ? 'bg-brand-500/15 text-brand-600 dark:text-brand-400'
          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white',
        className,
      )}
      aria-label={active ? 'Stop audio' : slow ? 'Play slowly (0.75x)' : 'Play audio'}
      title={slow ? 'Play at 0.75x' : 'Play at 1.0x'}
    >
      <Icon className={cn(size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4', active && 'fill-current')} />
      {label ?? (slow ? '0.75x' : null)}
    </button>
  )
}
