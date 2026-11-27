import { PartyPopper, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { isDue, type ReviewGrade } from '../../lib/srs'
import { speak, stopSpeaking } from '../../lib/speech'
import { cn } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import { SpeakButton } from '../ui/SpeakButton'

export function ReviewSession({ onClose }: { onClose: () => void }) {
  const reviewVocab = useAppStore((s) => s.reviewVocab)
  const settings = useAppStore((s) => s.settings)
  // Snapshot the queue once so items don't disappear mid-session.
  const [queue] = useState(() =>
    useAppStore
      .getState()
      .vocab.filter((v) => isDue(v))
      .slice(0, 20),
  )
  const [i, setI] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [stats, setStats] = useState({ again: 0, good: 0, easy: 0 })
  const item = queue[i]

  useEffect(() => {
    if (item) speak(item.word, { voiceURI: settings.voiceURI, rate: settings.speechRate, id: `rv-${item.id}` })
    return () => stopSpeaking()
  }, [item, settings.voiceURI, settings.speechRate])

  const grade = (g: ReviewGrade) => {
    reviewVocab(item.id, g)
    setStats((s) => ({ ...s, [g]: s[g] + 1 }))
    setRevealed(false)
    setI(i + 1)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!item) return
      if (e.key === ' ' && !revealed) {
        e.preventDefault()
        setRevealed(true)
      } else if (revealed && ['1', '2', '3'].includes(e.key)) {
        grade((['again', 'good', 'easy'] as const)[Number(e.key) - 1])
      } else if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="fixed inset-0 z-40 flex animate-fade-in flex-col bg-slate-50 dark:bg-ink-950" role="dialog" aria-modal="true" aria-label="Review session">
      <div className="mx-auto flex w-full max-w-xl items-center gap-4 px-4 pt-4 sm:pt-6">
        <button className="btn-icon" onClick={onClose} aria-label="Close review">
          <X className="h-6 w-6" />
        </button>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${(i / Math.max(queue.length, 1)) * 100}%` }} />
        </div>
        <span className="text-sm font-semibold text-slate-500 tabular-nums">
          {Math.min(i + 1, queue.length)}/{queue.length}
        </span>
      </div>

      {item ? (
        <div key={item.id} className="mx-auto flex w-full max-w-xl flex-1 animate-slide-up flex-col px-4 py-8">
          <div className="card flex flex-1 flex-col items-center justify-center p-8 text-center">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Do you remember?</p>
            <p className="mt-3 text-4xl font-extrabold tracking-tight">{item.word}</p>
            <p className="mt-2 font-mono text-sm text-slate-500">{item.phonetic}</p>
            <div className="mt-2 flex gap-1">
              <SpeakButton text={item.word} id={`rv-${item.id}`} size="md" />
              <SpeakButton text={item.word} id={`rv-${item.id}`} slow size="md" />
            </div>
            {revealed && (
              <div className="mt-8 w-full animate-slide-up border-t border-slate-100 pt-6 dark:border-white/5">
                <p className="text-2xl font-bold text-brand-600 dark:text-brand-400">{item.meaningId}</p>
                {item.example && <p className="mt-3 text-slate-600 italic dark:text-slate-400">“{item.example}”</p>}
              </div>
            )}
          </div>
          <div className="mt-6">
            {!revealed ? (
              <button className="btn-primary w-full py-3.5 text-base" onClick={() => setRevealed(true)}>
                Show meaning <kbd className="ml-2 hidden rounded bg-white/20 px-1.5 text-xs sm:inline">Space</kbd>
              </button>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { g: 'again', label: 'Again', sub: '10 min', cls: 'bg-rose-500 shadow-[0_3px_0_0_#be123c] hover:bg-rose-400' },
                    { g: 'good', label: 'Good', sub: 'Next box', cls: 'bg-sky-500 shadow-[0_3px_0_0_#0369a1] hover:bg-sky-400' },
                    { g: 'easy', label: 'Easy', sub: 'Skip ahead', cls: 'bg-brand-500 shadow-[0_3px_0_0_var(--color-brand-700)] hover:bg-brand-400' },
                  ] as const
                ).map((b, k) => (
                  <button key={b.g} onClick={() => grade(b.g)} className={cn('btn flex-col gap-0 py-3 text-white active:translate-y-[3px] active:shadow-none', b.cls)}>
                    <span>{b.label}</span>
                    <span className="text-[11px] font-medium opacity-80">
                      {b.sub} <span className="hidden sm:inline">· {k + 1}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mx-auto flex max-w-md flex-1 animate-pop flex-col items-center justify-center px-6 text-center">
          <PartyPopper className="h-16 w-16 text-violet-500" />
          <h2 className="mt-4 text-3xl font-extrabold">Review complete!</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            {stats.easy + stats.good} remembered · {stats.again} to practice again
          </p>
          <button className="btn-primary mt-8 w-full py-3.5" onClick={onClose} autoFocus>
            Done
          </button>
        </div>
      )}
    </div>
  )
}
