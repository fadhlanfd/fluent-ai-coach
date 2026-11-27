import { ArrowRight, Check, Lock, MessagesSquare, Play, Star, Target } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CURRICULUM, lessonsForTier } from '../../data/curriculum'
import { SCENARIOS } from '../../data/scenarios'
import { cn, dayKey } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import { TIER_META, tierOf, type Lesson, type Tier } from '../../types'
import { UnitIcon } from '../ui/UnitIcon'
import { LessonPlayer } from './LessonPlayer'

type LessonStatus = 'done' | 'current' | 'open' | 'locked'

const TIERS: Tier[] = ['beginner', 'intermediate', 'advanced']
const DAILY_GOAL = 50

function useLessonStatuses() {
  const level = useAppStore((s) => s.level) ?? 'A1'
  const completed = useAppStore((s) => s.completedLessons)
  return useMemo(() => {
    const userTier = TIER_META[tierOf(level)].index
    const map: Record<string, LessonStatus> = {}
    let nextLesson: Lesson | null = null
    for (const tier of TIERS) {
      const idx = TIER_META[tier].index
      const lessons = lessonsForTier(tier)
      let prevDone = true
      for (const { lesson } of lessons) {
        const done = Boolean(completed[lesson.id])
        let status: LessonStatus
        if (done) status = 'done'
        else if (idx > userTier) status = 'locked'
        else if (idx < userTier) status = 'open'
        else status = prevDone ? 'current' : 'locked'
        if (status === 'current' && !nextLesson) nextLesson = lesson
        map[lesson.id] = status
        prevDone = done
      }
    }
    if (!nextLesson) {
      // Everything in the current tier done → suggest first open lesson anywhere.
      const open = CURRICULUM.flatMap((u) => u.lessons).find((l) => map[l.id] === 'open')
      nextLesson = open ?? null
    }
    return { map, nextLesson, userTier: tierOf(level) }
  }, [level, completed])
}

export function LearningPath() {
  const { map, nextLesson, userTier } = useLessonStatuses()
  const completed = useAppStore((s) => s.completedLessons)
  const xpToday = useAppStore((s) => s.xpByDay[dayKey()] ?? 0)
  const setView = useAppStore((s) => s.setView)
  const startConversation = useAppStore((s) => s.startConversation)
  const [active, setActive] = useState<Lesson | null>(null)
  const [openTier, setOpenTier] = useState<Tier>(userTier)

  const recommended = SCENARIOS.find((s) => s.tier === userTier) ?? SCENARIOS[0]
  const totalLessons = CURRICULUM.reduce((n, u) => n + u.lessons.length, 0)
  const doneCount = Object.keys(completed).length
  const goalPct = Math.min(100, (xpToday / DAILY_GOAL) * 100)

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Hero row */}
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="card relative overflow-hidden p-5 sm:p-6">
          <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-brand-500/10 blur-2xl" />
          <p className="text-xs font-bold tracking-wide text-brand-600 uppercase dark:text-brand-400">Continue learning</p>
          {nextLesson ? (
            <>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight">{nextLesson.title}</h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{nextLesson.description}</p>
              <button className="btn-primary mt-5" onClick={() => setActive(nextLesson)}>
                <Play className="h-4 w-4 fill-current" /> Start lesson · +{nextLesson.xp} XP
              </button>
            </>
          ) : (
            <>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Path complete for your level 🎉</h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Level up from the header, or keep practicing in the Speaking Studio.</p>
            </>
          )}
          <div className="mt-6 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
              <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(doneCount / totalLessons) * 100}%` }} />
            </div>
            <span className="font-semibold tabular-nums">
              {doneCount}/{totalLessons} lessons
            </span>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="card flex items-center gap-4 p-5">
            <div className="relative h-16 w-16 shrink-0">
              <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="4" className="stroke-slate-100 dark:stroke-white/10" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className="stroke-amber-500 transition-all duration-700"
                  strokeDasharray={`${(goalPct / 100) * 97.4} 97.4`}
                />
              </svg>
              <Target className="absolute inset-0 m-auto h-6 w-6 text-amber-500" />
            </div>
            <div>
              <p className="text-sm font-semibold">Daily goal</p>
              <p className="text-2xl font-extrabold tabular-nums">
                {xpToday}
                <span className="text-sm font-semibold text-slate-400"> / {DAILY_GOAL} XP</span>
              </p>
            </div>
          </div>
          <button
            className="card group flex items-center gap-4 p-5 text-left transition hover:border-brand-500/40"
            onClick={() => {
              startConversation(recommended.id)
              setView('studio')
            }}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-500">
              <MessagesSquare className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Practice speaking</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{recommended.title}</p>
            </div>
            <ArrowRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      {/* Tier tabs */}
      <div className="mt-8 flex gap-2 overflow-x-auto pb-1" role="tablist">
        {TIERS.map((t) => {
          const meta = TIER_META[t]
          const locked = meta.index > TIER_META[userTier].index
          return (
            <button
              key={t}
              role="tab"
              aria-selected={openTier === t}
              onClick={() => setOpenTier(t)}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition',
                openTier === t
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-ink-900 dark:text-slate-300 dark:ring-white/10',
              )}
            >
              {locked && <Lock className="h-3.5 w-3.5" />}
              Level {meta.index} · {meta.label}
              <span className="opacity-60">{meta.range}</span>
            </button>
          )
        })}
      </div>

      {TIER_META[openTier].index > TIER_META[userTier].index && (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white/50 p-4 text-sm text-slate-600 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-400">
          <Lock className="mr-1.5 mb-0.5 inline h-4 w-4" />
          This level unlocks when your CEFR level reaches {TIER_META[openTier].range}. Switch level from the badge in the header anytime.
        </div>
      )}

      {/* Units */}
      <div className="mt-6 space-y-10">
        {CURRICULUM.filter((u) => u.tier === openTier).map((unit, ui) => {
          const unitDone = unit.lessons.every((l) => map[l.id] === 'done')
          return (
            <section key={unit.id} className="animate-slide-up" style={{ animationDelay: `${ui * 60}ms` }}>
              <div
                className={cn(
                  'flex items-center gap-4 rounded-2xl p-4 text-white shadow-sm',
                  openTier === 'beginner' ? 'bg-sky-500' : openTier === 'intermediate' ? 'bg-violet-500' : 'bg-amber-500',
                )}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
                  <UnitIcon name={unit.icon} className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold tracking-wide uppercase opacity-80">Unit {ui + 1}</p>
                  <h2 className="truncate text-lg font-bold">{unit.title}</h2>
                  <p className="truncate text-sm opacity-90">{unit.subtitle}</p>
                </div>
                {unitDone && <Star className="h-6 w-6 fill-amber-200 text-amber-200" />}
              </div>

              <ol className="relative mx-auto mt-6 flex max-w-md flex-col items-center gap-6">
                <span className="absolute top-4 bottom-4 left-1/2 w-1 -translate-x-1/2 rounded-full bg-slate-200 dark:bg-white/10" aria-hidden />
                {unit.lessons.map((lesson, li) => {
                  const status = map[lesson.id]
                  const offset = li % 2 === 0 ? '-translate-x-12 sm:-translate-x-20' : 'translate-x-12 sm:translate-x-20'
                  const record = completed[lesson.id]
                  return (
                    <li key={lesson.id} className={cn('relative flex flex-col items-center', offset)}>
                      {status === 'current' && (
                        <span className="mb-2 animate-bounce rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-brand-600 shadow ring-1 ring-slate-200 dark:bg-ink-800 dark:text-brand-400 dark:ring-white/10">
                          START
                        </span>
                      )}
                      <button
                        onClick={() => status !== 'locked' && setActive(lesson)}
                        disabled={status === 'locked'}
                        aria-label={`${lesson.title} — ${status}`}
                        className={cn(
                          'relative flex h-[72px] w-[72px] items-center justify-center rounded-full transition active:translate-y-1',
                          status === 'done' && 'bg-amber-400 text-white shadow-[0_6px_0_0_#d97706] active:shadow-none',
                          status === 'current' &&
                            'bg-brand-500 text-white shadow-[0_6px_0_0_var(--color-brand-700)] ring-8 ring-brand-500/20 active:shadow-none',
                          status === 'open' && 'bg-brand-400 text-white shadow-[0_6px_0_0_var(--color-brand-600)] active:shadow-none',
                          status === 'locked' && 'bg-slate-200 text-slate-400 shadow-[0_6px_0_0_#cbd5e1] dark:bg-ink-700 dark:text-slate-500 dark:shadow-[0_6px_0_0_#1c212c]',
                        )}
                      >
                        {status === 'done' ? (
                          <Check className="h-8 w-8" strokeWidth={3} />
                        ) : status === 'locked' ? (
                          <Lock className="h-7 w-7" />
                        ) : (
                          <Play className="h-7 w-7 fill-current" />
                        )}
                      </button>
                      <div className="mt-3 w-40 text-center">
                        <p className={cn('text-sm font-semibold', status === 'locked' && 'text-slate-400')}>{lesson.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {record ? `Best ${record.score}% · ${lesson.xp} XP` : `${lesson.exercises.length} activities · ${lesson.xp} XP`}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </section>
          )
        })}
      </div>

      {active && <LessonPlayer lesson={active} onClose={() => setActive(null)} />}
    </div>
  )
}
