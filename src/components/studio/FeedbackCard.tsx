import { ArrowRight, CheckCircle2, ChevronDown, Lightbulb, Sparkles, Wand2 } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../lib/utils'
import type { CoachFeedback } from '../../types'
import { SpeakButton } from '../ui/SpeakButton'

/** Grammar & naturalness coaching for one learner message. */
export function FeedbackCard({ feedback, id, original, defaultOpen, compact }: { feedback: CoachFeedback; id: string; original: string; defaultOpen?: boolean; compact?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen))
  const hasUpgrade = feedback.nativeVersion && feedback.nativeVersion.trim() !== original.trim() && feedback.nativeVersion !== feedback.corrected

  if (!feedback.hasIssues && !hasUpgrade && !feedback.indonesianTip) {
    return (
      <div className="flex items-center gap-1.5 text-xs font-medium text-brand-600 dark:text-brand-400">
        <CheckCircle2 className="h-3.5 w-3.5" /> Perfect — natural and correct!
      </div>
    )
  }

  return (
    <div className={cn('w-full overflow-hidden rounded-2xl border text-left', feedback.hasIssues ? 'border-amber-300/60 bg-amber-50/70 dark:border-amber-500/20 dark:bg-amber-500/[0.06]' : 'border-sky-300/50 bg-sky-50/70 dark:border-sky-500/20 dark:bg-sky-500/[0.06]')}>
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2 px-3 py-2 text-xs font-semibold" aria-expanded={open}>
        {feedback.hasIssues ? <Wand2 className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" /> : <Sparkles className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />}
        <span className={feedback.hasIssues ? 'text-amber-800 dark:text-amber-300' : 'text-sky-800 dark:text-sky-300'}>
          {feedback.hasIssues ? `${feedback.issues.length || 1} suggestion${feedback.issues.length > 1 ? 's' : ''} from your coach` : 'Sound more native'}
        </span>
        <ChevronDown className={cn('ml-auto h-4 w-4 opacity-60 transition', open && 'rotate-180')} />
      </button>
      {open && (
        <div className={cn('animate-fade-in space-y-3 border-t border-black/5 px-3 pt-2.5 pb-3 text-sm dark:border-white/5', compact && 'text-[13px]')}>
          {feedback.issues.length > 0 && (
            <ul className="space-y-2">
              {feedback.issues.map((iss, i) => (
                <li key={i}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-rose-500/10 px-1.5 py-0.5 text-rose-700 line-through decoration-rose-400 dark:text-rose-300">{iss.original}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="rounded bg-brand-500/10 px-1.5 py-0.5 font-medium text-brand-700 dark:text-brand-300">{iss.fix}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{iss.explanation}</p>
                </li>
              ))}
            </ul>
          )}
          {feedback.hasIssues && feedback.corrected && (
            <div>
              <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">Corrected</p>
              <p className="mt-0.5 font-medium">{feedback.corrected}</p>
            </div>
          )}
          {feedback.nativeVersion && feedback.nativeVersion !== original && (
            <div className="rounded-xl bg-white/70 p-2.5 dark:bg-white/5">
              <p className="flex items-center gap-1 text-[11px] font-bold tracking-wide text-violet-600 uppercase dark:text-violet-400">
                <Sparkles className="h-3 w-3" /> More native way to say it
              </p>
              <div className="mt-1 flex items-start gap-1">
                <p className="flex-1 font-medium">“{feedback.nativeVersion}”</p>
                <SpeakButton text={feedback.nativeVersion} id={`nv-${id}`} />
                <SpeakButton text={feedback.nativeVersion} id={`nv-${id}`} slow label="" />
              </div>
            </div>
          )}
          {feedback.indonesianTip && (
            <div className="flex gap-2 rounded-xl bg-white/70 p-2.5 dark:bg-white/5">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <p>
                <span className="mr-1 text-[11px] font-bold tracking-wide text-slate-500 uppercase">🇮🇩 Tips</span>
                {feedback.indonesianTip}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
