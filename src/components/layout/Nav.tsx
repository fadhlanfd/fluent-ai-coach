import { Library, Map, MessagesSquare } from 'lucide-react'
import { isDue } from '../../lib/srs'
import { cn } from '../../lib/utils'
import { useAppStore, type View } from '../../store/useAppStore'
import { Logo } from './Header'

const ITEMS: { id: View; label: string; icon: typeof Map; hint: string }[] = [
  { id: 'path', label: 'Learn', icon: Map, hint: 'Guided path' },
  { id: 'studio', label: 'Speak', icon: MessagesSquare, hint: 'AI conversation' },
  { id: 'vault', label: 'Vault', icon: Library, hint: 'Vocabulary' },
]

function useDueCount() {
  return useAppStore((s) => s.vocab.filter((v) => isDue(v)).length)
}

export function Sidebar() {
  const view = useAppStore((s) => s.view)
  const setView = useAppStore((s) => s.setView)
  const due = useDueCount()
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200/80 bg-white px-3 py-4 lg:flex dark:border-white/5 dark:bg-ink-950">
      <div className="px-2 pb-6">
        <Logo />
      </div>
      <nav className="flex flex-col gap-1" aria-label="Main">
        {ITEMS.map(({ id, label, icon: Icon, hint }) => (
          <button
            key={id}
            onClick={() => setView(id)}
            aria-current={view === id ? 'page' : undefined}
            className={cn(
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition',
              view === id
                ? 'bg-brand-500/10 text-brand-700 dark:text-brand-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-200',
            )}
          >
            <Icon className="h-5 w-5" />
            <div className="flex-1">
              <div className="text-sm font-semibold">{label}</div>
              <div className="text-xs opacity-70">{hint}</div>
            </div>
            {id === 'vault' && due > 0 && (
              <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{due}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="mt-auto rounded-2xl bg-gradient-to-br from-brand-500/10 to-sky-500/10 p-4 text-xs text-slate-600 dark:text-slate-300">
        <p className="font-semibold text-slate-900 dark:text-white">Tip</p>
        <p className="mt-1 leading-relaxed">Speak out loud for 10 minutes a day. Consistency beats intensity.</p>
      </div>
    </aside>
  )
}

export function BottomNav() {
  const view = useAppStore((s) => s.view)
  const setView = useAppStore((s) => s.setView)
  const due = useDueCount()
  return (
    <nav
      className="flex shrink-0 border-t border-slate-200/80 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden dark:border-white/5 dark:bg-ink-950/90"
      aria-label="Main"
    >
      {ITEMS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => setView(id)}
          aria-current={view === id ? 'page' : undefined}
          className={cn(
            'relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition',
            view === id ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400',
          )}
        >
          <Icon className={cn('h-6 w-6 transition', view === id && 'scale-110')} />
          {label}
          {id === 'vault' && due > 0 && (
            <span className="absolute top-1.5 left-1/2 ml-2 rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">{due}</span>
          )}
        </button>
      ))}
    </nav>
  )
}
