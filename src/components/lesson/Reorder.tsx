import { useMemo, useState } from 'react'
import { cn, normalizeWords, shuffle } from '../../lib/utils'
import { SpeakButton } from '../ui/SpeakButton'
import { FeedbackBar } from './FeedbackBar'

export function Reorder({ answer, translation, onDone }: { answer: string; translation: string; onDone: (correct: boolean) => void }) {
  const words = useMemo(() => {
    const w = answer.split(/\s+/).map((text, i) => ({ id: i, text }))
    let s = shuffle(w)
    // Make sure it's actually scrambled.
    for (let k = 0; k < 5 && s.map((x) => x.id).join() === w.map((x) => x.id).join(); k++) s = shuffle(w)
    return s
  }, [answer])
  const [chosen, setChosen] = useState<number[]>([])
  const [state, setState] = useState<'idle' | 'correct' | 'wrong'>('idle')

  const built = chosen.map((id) => words.find((w) => w.id === id)!.text).join(' ')
  const check = () => setState(normalizeWords(built).join(' ') === normalizeWords(answer).join(' ') ? 'correct' : 'wrong')

  return (
    <>
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-6">
        <p className="text-sm font-bold text-slate-500 uppercase">Sentence builder</p>
        <h2 className="mt-1 text-2xl font-bold">Translate into English</h2>
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm dark:bg-ink-900">
          <span className="text-2xl">🇮🇩</span>
          <p className="text-lg font-medium">{translation}</p>
        </div>

        <div
          className={cn(
            'mt-6 flex min-h-[72px] flex-wrap content-start gap-2 border-b-2 border-slate-200 pb-3 dark:border-white/10',
            state === 'wrong' && 'animate-shake',
          )}
        >
          {chosen.map((id) => {
            const w = words.find((x) => x.id === id)!
            return (
              <button
                key={id}
                disabled={state !== 'idle'}
                onClick={() => setChosen((c) => c.filter((x) => x !== id))}
                className="animate-pop rounded-xl border-2 border-slate-200 bg-white px-3 py-2 font-semibold shadow-[0_2px_0_0] shadow-slate-200 dark:border-white/10 dark:bg-ink-850 dark:shadow-ink-700"
              >
                {w.text}
              </button>
            )
          })}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {words.map((w) => {
            const used = chosen.includes(w.id)
            return (
              <button
                key={w.id}
                disabled={used || state !== 'idle'}
                onClick={() => setChosen((c) => [...c, w.id])}
                className={cn(
                  'rounded-xl border-2 px-3 py-2 font-semibold transition',
                  used
                    ? 'border-transparent bg-slate-200 text-transparent dark:bg-white/5'
                    : 'border-slate-200 bg-white shadow-[0_2px_0_0] shadow-slate-200 hover:border-brand-400 active:translate-y-[2px] active:shadow-none dark:border-white/10 dark:bg-ink-850 dark:shadow-ink-700',
                )}
              >
                {w.text}
              </button>
            )
          })}
        </div>
      </div>
      <FeedbackBar
        state={state}
        canCheck={chosen.length === words.length}
        onCheck={check}
        onContinue={() => onDone(state === 'correct')}
        title={state === 'wrong' ? 'Correct sentence:' : undefined}
        detail={
          <span className="flex items-center gap-1">
            <span className="font-medium">{answer}.</span>
            <SpeakButton text={answer} id={`ro-${answer}`} />
          </span>
        }
      />
    </>
  )
}
