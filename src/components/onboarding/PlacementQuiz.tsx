import { ArrowRight, Check, Headphones, MessagesSquare, Route, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { levelFromScore, PLACEMENT } from '../../data/placement'
import { cn } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import { toast } from '../../store/useToast'
import { CEFR_LEVELS, TIER_META, tierOf, type CEFR } from '../../types'
import { Logo } from '../layout/Header'
import { LevelBadge } from '../ui/LevelBadge'

type Step = 'welcome' | 'quiz' | 'result' | 'manual'

export function PlacementQuiz() {
  const completePlacement = useAppStore((s) => s.completePlacement)
  const addXp = useAppStore((s) => s.addXp)
  const [step, setStep] = useState<Step>('welcome')
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [chosen, setChosen] = useState<CEFR>('A1')

  const q = PLACEMENT[index]
  const revealed = picked !== null

  const answer = (i: number) => {
    if (revealed) return
    setPicked(i)
    if (i === q.answer) setScore((s) => s + 1)
  }

  const next = () => {
    if (index + 1 < PLACEMENT.length) {
      setIndex(index + 1)
      setPicked(null)
    } else {
      setChosen(levelFromScore(score))
      setStep('result')
    }
  }

  const finish = (level: CEFR) => {
    completePlacement(level)
    addXp(10)
    toast.success(`Welcome aboard! Your level: ${level}`, `${TIER_META[tierOf(level)].label} path is ready.`)
  }

  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-brand-500/[0.07] via-transparent to-transparent">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-5 py-6 sm:py-10">
        <div className="flex items-center justify-between">
          <Logo />
          {step === 'quiz' && (
            <span className="text-sm font-semibold text-slate-500 tabular-nums dark:text-slate-400">
              {index + 1} / {PLACEMENT.length}
            </span>
          )}
        </div>

        {step === 'welcome' && (
          <div className="flex flex-1 animate-slide-up flex-col justify-center py-10">
            <span className="chip mb-4 w-fit bg-brand-500/10 text-brand-600 dark:text-brand-400">
              <Sparkles className="h-3.5 w-3.5" /> AI English Coach
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
              Speak English with confidence.
            </h1>
            <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
              Real-time voice conversations, instant grammar coaching with Indonesian explanations, and a guided path from A1 to C2.
            </p>
            <ul className="mt-8 space-y-3 text-sm">
              {[
                { icon: Headphones, text: 'Hands-free voice calls with an AI tutor' },
                { icon: MessagesSquare, text: 'Gentle corrections + “say it like a native” upgrades' },
                { icon: Route, text: 'Bite-sized lessons with spaced-repetition vocabulary' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm dark:bg-ink-800">
                    <Icon className="h-4 w-4 text-brand-500" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <button className="btn-primary flex-1 py-3.5 text-base" onClick={() => setStep('quiz')}>
                Find my level <ArrowRight className="h-4 w-4" />
              </button>
              <button className="btn-secondary py-3.5" onClick={() => setStep('manual')}>
                I’ll choose my level
              </button>
            </div>
            <p className="mt-4 text-center text-xs text-slate-500 sm:text-left">5 quick questions · about 1 minute</p>
          </div>
        )}

        {step === 'quiz' && (
          <div key={q.id} className="flex flex-1 animate-slide-up flex-col py-8">
            <div className="mb-8 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-brand-500 transition-all duration-500"
                style={{ width: `${((index + (revealed ? 1 : 0)) / PLACEMENT.length) * 100}%` }}
              />
            </div>
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Question {index + 1}</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">{q.prompt}</h2>
            {q.context && (
              <blockquote className="mt-4 rounded-xl border-l-4 border-brand-500 bg-white px-4 py-3 text-slate-700 italic shadow-sm dark:bg-ink-900 dark:text-slate-300">
                {q.context}
              </blockquote>
            )}
            <div className="mt-6 grid gap-2.5">
              {q.options.map((opt, i) => {
                const isRight = revealed && i === q.answer
                const isWrong = revealed && i === picked && i !== q.answer
                return (
                  <button
                    key={opt}
                    onClick={() => answer(i)}
                    disabled={revealed}
                    className={cn(
                      'flex items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3.5 text-left text-[15px] font-medium transition disabled:cursor-default dark:bg-ink-900',
                      !revealed && 'border-slate-200 hover:border-brand-400 hover:bg-brand-50 active:scale-[0.99] dark:border-white/10 dark:hover:bg-brand-500/5',
                      isRight && 'border-brand-500 bg-brand-50 dark:bg-brand-500/10',
                      isWrong && 'animate-shake border-rose-400 bg-rose-50 dark:bg-rose-500/10',
                      revealed && !isRight && !isWrong && 'border-slate-200 opacity-60 dark:border-white/10',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold',
                        isRight ? 'border-brand-500 bg-brand-500 text-white' : isWrong ? 'border-rose-400 bg-rose-400 text-white' : 'border-slate-300 dark:border-white/15',
                      )}
                    >
                      {isRight ? <Check className="h-4 w-4" /> : isWrong ? <X className="h-4 w-4" /> : String.fromCharCode(65 + i)}
                    </span>
                    {opt}
                  </button>
                )
              })}
            </div>
            <div className="mt-auto pt-8">
              <button className="btn-primary w-full py-3.5 text-base" disabled={!revealed} onClick={next}>
                {index + 1 < PLACEMENT.length ? 'Continue' : 'See my level'}
              </button>
            </div>
          </div>
        )}

        {step === 'result' && (
          <div className="flex flex-1 animate-pop flex-col items-center justify-center py-10 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-brand-500 text-4xl font-extrabold text-white shadow-[0_6px_0_0_var(--color-brand-700)]">
              {chosen}
            </div>
            <h2 className="mt-6 text-3xl font-extrabold tracking-tight">
              You scored {score}/{PLACEMENT.length}
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              We recommend starting at <b>{chosen}</b> — {TIER_META[tierOf(chosen)].label}. {TIER_META[tierOf(chosen)].blurb}.
            </p>
            <LevelPicker value={chosen} onChange={setChosen} className="mt-8" />
            <button className="btn-primary mt-8 w-full py-3.5 text-base" onClick={() => finish(chosen)}>
              Start learning at {chosen} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {step === 'manual' && (
          <div className="flex flex-1 animate-slide-up flex-col justify-center py-10">
            <h2 className="text-3xl font-extrabold tracking-tight">Choose your level</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">You can change this anytime from the header.</p>
            <LevelPicker value={chosen} onChange={setChosen} className="mt-8" detailed />
            <div className="mt-8 flex gap-3">
              <button className="btn-secondary" onClick={() => setStep('welcome')}>
                Back
              </button>
              <button className="btn-primary flex-1 py-3.5 text-base" onClick={() => finish(chosen)}>
                Continue with {chosen}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function LevelPicker({ value, onChange, className, detailed }: { value: CEFR; onChange: (l: CEFR) => void; className?: string; detailed?: boolean }) {
  return (
    <div className={cn('grid w-full grid-cols-3 gap-2', detailed && 'grid-cols-2 sm:grid-cols-3', className)}>
      {CEFR_LEVELS.map((l) => (
        <button
          key={l}
          onClick={() => onChange(l)}
          className={cn(
            'rounded-2xl border-2 bg-white p-3 text-left transition active:scale-[0.98] dark:bg-ink-900',
            value === l ? 'border-brand-500 ring-4 ring-brand-500/15' : 'border-slate-200 hover:border-slate-300 dark:border-white/10',
          )}
        >
          <LevelBadge level={l} />
          <p className="mt-2 text-sm font-semibold">{TIER_META[tierOf(l)].label}</p>
          {detailed && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{TIER_META[tierOf(l)].blurb}</p>}
        </button>
      ))}
    </div>
  )
}
