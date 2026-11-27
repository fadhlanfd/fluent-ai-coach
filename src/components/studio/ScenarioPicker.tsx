import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { SCENARIOS } from '../../data/scenarios'
import { cn } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import { TIER_META, tierOf } from '../../types'
import { UnitIcon } from '../ui/UnitIcon'

const TONE = {
  coffee: 'from-amber-500/15 to-orange-500/5 text-amber-600 dark:text-amber-400',
  travel: 'from-sky-500/15 to-cyan-500/5 text-sky-600 dark:text-sky-400',
  interview: 'from-violet-500/15 to-indigo-500/5 text-violet-600 dark:text-violet-400',
  negotiation: 'from-rose-500/15 to-pink-500/5 text-rose-600 dark:text-rose-400',
  free: 'from-brand-500/15 to-teal-500/5 text-brand-600 dark:text-brand-400',
} as Record<string, string>

export function ScenarioPicker({ onStart }: { onStart: (scenarioId: string, topic?: string) => void }) {
  const level = useAppStore((s) => s.level) ?? 'A1'
  const userTier = TIER_META[tierOf(level)].index
  const [topic, setTopic] = useState('')

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 lg:py-10">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Conversation Studio</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">Pick a roleplay. Chat by text, or jump into a hands-free voice call.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {SCENARIOS.map((s) => {
          const recommended = s.id !== 'free' && TIER_META[s.tier].index === userTier
          const isFree = s.id === 'free'
          return (
            <div
              key={s.id}
              className={cn('card group relative flex flex-col overflow-hidden p-5 transition hover:-translate-y-0.5 hover:shadow-md', isFree && 'sm:col-span-2')}
            >
              <div className={cn('absolute inset-0 bg-gradient-to-br opacity-60', TONE[s.id])} />
              <div className="relative flex items-start gap-4">
                <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm dark:bg-ink-800', TONE[s.id])}>
                  <UnitIcon name={s.icon} className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold">{s.title}</h2>
                    <span className="chip bg-white/80 text-slate-600 ring-1 ring-slate-200 dark:bg-white/5 dark:text-slate-300 dark:ring-white/10">{s.levels}</span>
                    {recommended && <span className="chip bg-brand-500 text-white">For you</span>}
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{s.description}</p>
                  <p className="mt-2 text-xs text-slate-500">You’ll talk with: {s.role}</p>
                </div>
              </div>
              {isFree ? (
                <form
                  className="relative mt-4 flex flex-col gap-2 sm:flex-row"
                  onSubmit={(e) => {
                    e.preventDefault()
                    onStart(s.id, topic)
                  }}
                >
                  <input className="input flex-1" placeholder="Optional: choose a topic (e.g. AI in healthcare, K-dramas, football)" value={topic} onChange={(e) => setTopic(e.target.value)} />
                  <button className="btn-primary" type="submit">
                    Start talking <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <button className="btn-secondary relative mt-4 self-start" onClick={() => onStart(s.id)}>
                  Start roleplay <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
