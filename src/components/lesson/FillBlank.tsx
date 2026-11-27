import { useState } from 'react'
import { cn } from '../../lib/utils'
import { SpeakButton } from '../ui/SpeakButton'
import { FeedbackBar } from './FeedbackBar'

interface Props {
  sentence: string
  options: string[]
  answer: string
  explanation: string
  onDone: (correct: boolean) => void
}

export function FillBlank({ sentence, options, answer, explanation, onDone }: Props) {
  const [picked, setPicked] = useState<string | null>(null)
  const [state, setState] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [before, after] = sentence.split('___')
  const full = sentence.replace('___', answer)

  return (
    <>
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-6">
        <p className="text-sm font-bold text-slate-500 uppercase">Fill in the blank</p>
        <h2 className="mt-1 text-2xl font-bold">Complete the sentence</h2>
        <div className="card mt-8 p-6 text-xl leading-relaxed font-medium sm:text-2xl">
          {before}
          <span
            className={cn(
              'mx-1 inline-block min-w-[5rem] rounded-lg border-b-4 px-2 text-center transition',
              !picked && 'border-slate-300 text-transparent dark:border-white/20',
              picked && state === 'idle' && 'border-brand-500 text-brand-600 dark:text-brand-400',
              state === 'correct' && 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-300',
              state === 'wrong' && 'animate-shake border-rose-500 bg-rose-500/10 text-rose-600',
            )}
          >
            {picked ?? '____'}
          </span>
          {after}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          {options.map((o) => (
            <button
              key={o}
              disabled={state !== 'idle'}
              onClick={() => setPicked(o)}
              className={cn(
                'rounded-2xl border-2 bg-white px-4 py-3.5 text-base font-semibold shadow-[0_3px_0_0] shadow-slate-200 transition active:translate-y-[3px] active:shadow-none dark:bg-ink-900 dark:shadow-ink-700',
                picked === o ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-slate-200 dark:border-white/10',
                state !== 'idle' && o === answer && 'border-brand-500 bg-brand-50 dark:bg-brand-500/10',
              )}
            >
              {o}
            </button>
          ))}
        </div>
      </div>
      <FeedbackBar
        state={state}
        canCheck={picked !== null}
        onCheck={() => setState(picked === answer ? 'correct' : 'wrong')}
        onContinue={() => onDone(state === 'correct')}
        title={state === 'wrong' ? `Correct answer: ${answer}` : undefined}
        detail={
          <span className="flex items-start gap-1">
            <span>{explanation}</span>
            <SpeakButton text={full} id={`fill-${full}`} />
          </span>
        }
      />
    </>
  )
}
