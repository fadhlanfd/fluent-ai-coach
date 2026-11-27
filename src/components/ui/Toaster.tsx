import { CheckCircle2, Info, Sparkles, X, XCircle } from 'lucide-react'
import { useToastStore, type ToastKind } from '../../store/useToast'
import { cn } from '../../lib/utils'

const ICONS: Record<ToastKind, typeof Info> = { success: CheckCircle2, error: XCircle, info: Info, xp: Sparkles }
const TONES: Record<ToastKind, string> = {
  success: 'text-brand-500',
  error: 'text-rose-500',
  info: 'text-sky-500',
  xp: 'text-amber-500',
}

export function Toaster() {
  const { toasts, dismiss } = useToastStore()
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-3 sm:top-auto sm:right-4 sm:bottom-4 sm:left-auto sm:items-end"
    >
      {toasts.map((t) => {
        const Icon = ICONS[t.kind]
        return (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className="card pointer-events-auto flex w-full max-w-sm animate-slide-up items-start gap-3 p-3.5 shadow-lg dark:shadow-black/40"
          >
            <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', TONES[t.kind])} />
            <div className="min-w-0 flex-1">
              <p className={cn('text-sm font-semibold', t.kind === 'xp' && 'text-amber-500')}>{t.title}</p>
              {t.description && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{t.description}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="btn-icon -m-1 h-7 w-7" aria-label="Dismiss notification">
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
