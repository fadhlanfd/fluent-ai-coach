import { CheckCircle2, XCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface Props {
  state: 'idle' | 'correct' | 'wrong'
  canCheck: boolean
  onCheck: () => void
  onContinue: () => void
  title?: string
  detail?: ReactNode
  checkLabel?: string
  continueLabel?: string
  extra?: ReactNode
}

/** Duolingo-style bottom action bar: Check → (Correct | Try again) → Continue. */
export function FeedbackBar({ state, canCheck, onCheck, onContinue, title, detail, checkLabel = 'Check', continueLabel = 'Continue', extra }: Props) {
  return (
    <div
      className={cn(
        'border-t px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition-colors sm:px-6',
        state === 'idle' && 'border-slate-200 dark:border-white/5',
        state === 'correct' && 'border-brand-200 bg-brand-50 dark:border-brand-500/20 dark:bg-brand-500/10',
        state === 'wrong' && 'border-rose-200 bg-rose-50 dark:border-rose-500/20 dark:bg-rose-500/10',
      )}
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          {state !== 'idle' && (
            <div className="flex animate-slide-up gap-3">
              {state === 'correct' ? (
                <CheckCircle2 className="h-7 w-7 shrink-0 text-brand-500" />
              ) : (
                <XCircle className="h-7 w-7 shrink-0 text-rose-500" />
              )}
              <div>
                <p className={cn('font-bold', state === 'correct' ? 'text-brand-700 dark:text-brand-300' : 'text-rose-700 dark:text-rose-300')}>
                  {title ?? (state === 'correct' ? 'Nice work!' : 'Not quite')}
                </p>
                {detail && <div className="mt-0.5 text-sm text-slate-700 dark:text-slate-300">{detail}</div>}
              </div>
            </div>
          )}
          {state === 'idle' && extra}
        </div>
        {state === 'idle' ? (
          <button className="btn-primary w-full py-3 sm:w-40" disabled={!canCheck} onClick={onCheck}>
            {checkLabel}
          </button>
        ) : (
          <button
            className={cn('btn-primary w-full py-3 sm:w-40', state === 'wrong' && 'bg-rose-500 shadow-[0_3px_0_0_#be123c] hover:bg-rose-400')}
            onClick={onContinue}
            autoFocus
          >
            {continueLabel}
          </button>
        )}
      </div>
    </div>
  )
}
