import { Trophy, X, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { stopSpeaking } from '../../lib/speech'
import { useAppStore } from '../../store/useAppStore'
import { toast } from '../../store/useToast'
import type { Lesson } from '../../types'
import { FillBlank } from './FillBlank'
import { Flashcards } from './Flashcards'
import { Reorder } from './Reorder'
import { SpeakChallenge } from './SpeakChallenge'

export function LessonPlayer({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const completeLesson = useAppStore((s) => s.completeLesson)
  const alreadyDone = useAppStore((s) => Boolean(s.completedLessons[lesson.id]))
  const [step, setStep] = useState(0)
  const [results, setResults] = useState<(boolean | null)[]>([])
  const [finished, setFinished] = useState<{ score: number; xp: number } | null>(null)

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
      stopSpeaking()
    }
  }, [])

  const total = lesson.exercises.length
  const exercise = lesson.exercises[step]

  const advance = (result: boolean | null) => {
    stopSpeaking()
    const nextResults = [...results, result]
    setResults(nextResults)
    if (step + 1 < total) {
      setStep(step + 1)
      return
    }
    const graded = nextResults.filter((r) => r !== null)
    const correct = graded.filter(Boolean).length
    const score = graded.length ? Math.round((correct / graded.length) * 100) : 100
    const xp = alreadyDone ? Math.round(lesson.xp / 2) : lesson.xp
    completeLesson(lesson.id, score, lesson.xp)
    setFinished({ score, xp })
    toast.xp(xp, `Lesson complete: ${lesson.title}`)
  }

  return (
    <div className="fixed inset-0 z-40 flex animate-fade-in flex-col bg-slate-50 dark:bg-ink-950" role="dialog" aria-modal="true" aria-label={lesson.title}>
      <div className="mx-auto flex w-full max-w-2xl items-center gap-4 px-4 pt-4 sm:pt-6">
        <button className="btn-icon" onClick={onClose} aria-label="Exit lesson">
          <X className="h-6 w-6" />
        </button>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-brand-500 transition-all duration-500"
            style={{ width: `${((finished ? total : step) / total) * 100}%` }}
          />
        </div>
        <span className="text-sm font-semibold text-slate-500 tabular-nums">
          {Math.min(step + 1, total)}/{total}
        </span>
      </div>

      {finished ? (
        <div className="mx-auto flex w-full max-w-md flex-1 animate-pop flex-col items-center justify-center px-6 text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber-400 text-white shadow-[0_6px_0_0_#d97706]">
            <Trophy className="h-12 w-12" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight">Lesson complete!</h2>
          <p className="mt-1 text-slate-600 dark:text-slate-400">{lesson.title}</p>
          <div className="mt-8 grid w-full grid-cols-2 gap-3">
            <div className="rounded-2xl border-2 border-amber-400 p-4">
              <p className="text-xs font-bold text-amber-500 uppercase">Total XP</p>
              <p className="mt-1 flex items-center justify-center gap-1 text-2xl font-extrabold">
                <Zap className="h-5 w-5 fill-amber-400 text-amber-400" />
                {finished.xp}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-brand-500 p-4">
              <p className="text-xs font-bold text-brand-500 uppercase">Accuracy</p>
              <p className="mt-1 text-2xl font-extrabold">{finished.score}%</p>
            </div>
          </div>
          <button className="btn-primary mt-10 w-full py-3.5 text-base" onClick={onClose} autoFocus>
            Continue
          </button>
        </div>
      ) : (
        <div key={step} className="flex flex-1 animate-slide-up flex-col overflow-y-auto">
          {exercise.kind === 'flashcards' && <Flashcards cards={exercise.cards} onDone={() => advance(null)} />}
          {exercise.kind === 'fill' && <FillBlank {...exercise} onDone={advance} />}
          {exercise.kind === 'reorder' && <Reorder answer={exercise.answer} translation={exercise.translation} onDone={advance} />}
          {exercise.kind === 'speak' && <SpeakChallenge phrase={exercise.phrase} tip={exercise.tip} onDone={advance} />}
        </div>
      )}
    </div>
  )
}
