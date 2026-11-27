import { BookOpen, Brain, Library, MessagesSquare, PenLine, Plus, Search, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { lessonsForTier } from '../../data/curriculum'
import { isDue, MASTERY_META, masteryOf } from '../../lib/srs'
import { cn, relativeTime } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import { toast } from '../../store/useToast'
import { tierOf, type Mastery, type VocabItem } from '../../types'
import { Sheet } from '../ui/Sheet'
import { SpeakButton } from '../ui/SpeakButton'
import { ReviewSession } from './ReviewSession'

const FILTERS: (Mastery | 'all' | 'due')[] = ['all', 'due', 'new', 'learning', 'reviewing', 'mastered']
const SOURCE_ICON = { lesson: BookOpen, chat: MessagesSquare, manual: PenLine }

export function VocabVault() {
  const vocab = useAppStore((s) => s.vocab)
  const level = useAppStore((s) => s.level) ?? 'A1'
  const saveVocab = useAppStore((s) => s.saveVocab)
  const deleteVocab = useAppStore((s) => s.deleteVocab)
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all')
  const [query, setQuery] = useState('')
  const [reviewing, setReviewing] = useState(false)
  const [adding, setAdding] = useState(false)

  const due = vocab.filter((v) => isDue(v))
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: vocab.length, due: due.length, new: 0, learning: 0, reviewing: 0, mastered: 0 }
    vocab.forEach((v) => c[masteryOf(v)]++)
    return c
  }, [vocab, due.length])

  const list = vocab.filter((v) => {
    if (filter === 'due' && !isDue(v)) return false
    if (filter !== 'all' && filter !== 'due' && masteryOf(v) !== filter) return false
    if (query && !`${v.word} ${v.meaningId} ${v.example}`.toLowerCase().includes(query.toLowerCase())) return false
    return true
  })

  const importStarter = () => {
    const cards = lessonsForTier(tierOf(level))
      .flatMap(({ lesson }) => lesson.exercises)
      .flatMap((e) => (e.kind === 'flashcards' ? e.cards : []))
      .slice(0, 8)
    const added = cards.filter((c) => saveVocab(c, 'lesson')).length
    toast.success(`Added ${added} starter words`, 'Start a review to lock them in.')
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Vocabulary Vault</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Spaced repetition: review words right before you’d forget them.
          </p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4" /> Add word
          </button>
          <button className="btn-primary" disabled={due.length === 0} onClick={() => setReviewing(true)}>
            <Brain className="h-4 w-4" /> Review {due.length > 0 ? `${due.length} due` : ''}
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(['new', 'learning', 'reviewing', 'mastered'] as Mastery[]).map((m) => (
          <div key={m} className="card p-4">
            <span className={cn('chip', MASTERY_META[m].className)}>{MASTERY_META[m].label}</span>
            <p className="mt-2 text-2xl font-extrabold tabular-nums">{counts[m]}</p>
          </div>
        ))}
      </div>

      {vocab.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-500">
            <Library className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-lg font-bold">Your vault is empty</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-600 dark:text-slate-400">
            Save tricky words from lesson flashcards or AI chats — they’ll appear here with Indonesian meanings and audio.
          </p>
          <button className="btn-primary mt-5" onClick={importStarter}>
            Add starter words for {level}
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="input pl-9" placeholder="Search words or meanings…" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    'shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition',
                    filter === f
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-ink-900 dark:text-slate-300 dark:ring-white/10',
                  )}
                >
                  {f} <span className="opacity-60">{counts[f]}</span>
                </button>
              ))}
            </div>
          </div>

          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {list.map((v) => (
              <VocabCard key={v.id} item={v} onDelete={() => deleteVocab(v.id)} />
            ))}
            {list.length === 0 && <li className="col-span-full py-10 text-center text-sm text-slate-500">No words match this filter.</li>}
          </ul>
        </>
      )}

      {reviewing && <ReviewSession onClose={() => setReviewing(false)} />}
      <AddWordSheet open={adding} onClose={() => setAdding(false)} />
    </div>
  )
}

function VocabCard({ item, onDelete }: { item: VocabItem; onDelete: () => void }) {
  const mastery = masteryOf(item)
  const SourceIcon = SOURCE_ICON[item.source]
  const due = isDue(item)
  return (
    <li className="card group flex gap-3 p-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-lg font-bold">{item.word}</p>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{item.phonetic}</span>
          <SpeakButton text={item.word} id={`v-${item.id}`} />
        </div>
        <p className="mt-0.5 text-sm font-medium text-brand-700 dark:text-brand-300">🇮🇩 {item.meaningId}</p>
        {item.example && <p className="mt-2 text-sm text-slate-600 italic dark:text-slate-400">“{item.example}”</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className={cn('chip', MASTERY_META[mastery].className)}>{MASTERY_META[mastery].label}</span>
          {due && <span className="chip bg-rose-500/10 text-rose-600 dark:text-rose-400">Due</span>}
          <span className="flex items-center gap-1">
            <SourceIcon className="h-3 w-3" /> {item.source} · {relativeTime(item.addedAt)}
          </span>
          {/* Leitner box indicator */}
          <span className="ml-auto flex gap-0.5" title={`Box ${item.box}/5`}>
            {[1, 2, 3, 4, 5].map((b) => (
              <span key={b} className={cn('h-1.5 w-3 rounded-full', b <= item.box ? 'bg-brand-500' : 'bg-slate-200 dark:bg-white/10')} />
            ))}
          </span>
        </div>
      </div>
      <button
        className="btn-icon h-8 w-8 shrink-0 opacity-60 transition group-hover:opacity-100 hover:text-rose-500"
        onClick={onDelete}
        aria-label={`Delete ${item.word}`}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  )
}

function AddWordSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const saveVocab = useAppStore((s) => s.saveVocab)
  const [form, setForm] = useState({ word: '', meaningId: '', phonetic: '', example: '' })
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.word.trim() || !form.meaningId.trim()) return
    const ok = saveVocab({ ...form, word: form.word.trim(), meaningId: form.meaningId.trim() }, 'manual')
    if (ok) {
      toast.success('Word added', form.word)
      setForm({ word: '', meaningId: '', phonetic: '', example: '' })
      onClose()
    } else toast.info('Already in your vault', form.word)
  }

  return (
    <Sheet open={open} onClose={onClose} title="Add a word" subtitle="Build your personal deck.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="w-word">English word or phrase *</label>
          <input id="w-word" className="input" value={form.word} onChange={set('word')} placeholder="e.g. take for granted" autoFocus />
        </div>
        <div>
          <label className="label" htmlFor="w-mean">Indonesian meaning *</label>
          <input id="w-mean" className="input" value={form.meaningId} onChange={set('meaningId')} placeholder="e.g. menganggap remeh" />
        </div>
        <div>
          <label className="label" htmlFor="w-ph">Phonetic (optional)</label>
          <input id="w-ph" className="input font-mono" value={form.phonetic} onChange={set('phonetic')} placeholder="/teɪk fər ˈɡræn.tɪd/" />
        </div>
        <div>
          <label className="label" htmlFor="w-ex">Example sentence (optional)</label>
          <input id="w-ex" className="input" value={form.example} onChange={set('example')} placeholder="Don’t take your health for granted." />
        </div>
        <div className="flex gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            <X className="h-4 w-4" /> Cancel
          </button>
          <button type="submit" className="btn-primary flex-1" disabled={!form.word.trim() || !form.meaningId.trim()}>
            Save word
          </button>
        </div>
      </form>
    </Sheet>
  )
}
