import type { Mastery, VocabItem, VocabSeed } from '../types'
import { uid } from './utils'

/** Leitner intervals in days for boxes 0..5. */
const INTERVALS = [0, 1, 2, 4, 8, 16]
const DAY = 86_400_000

export type ReviewGrade = 'again' | 'good' | 'easy'

export function createVocabItem(seed: VocabSeed, source: VocabItem['source']): VocabItem {
  return {
    ...seed,
    id: uid('v_'),
    source,
    addedAt: Date.now(),
    box: 0,
    dueAt: Date.now(),
    reviews: 0,
    lapses: 0,
  }
}

export function review(item: VocabItem, grade: ReviewGrade): VocabItem {
  let box = item.box
  if (grade === 'again') box = Math.max(0, box - 2)
  else if (grade === 'good') box = Math.min(5, box + 1)
  else box = Math.min(5, box + 2)
  const interval = grade === 'again' ? 10 * 60 * 1000 : INTERVALS[box] * DAY
  return {
    ...item,
    box,
    dueAt: Date.now() + interval,
    reviews: item.reviews + 1,
    lapses: item.lapses + (grade === 'again' ? 1 : 0),
  }
}

export function masteryOf(item: VocabItem): Mastery {
  if (item.reviews === 0) return 'new'
  if (item.box >= 5) return 'mastered'
  if (item.box >= 3) return 'reviewing'
  return 'learning'
}

export function isDue(item: VocabItem, now = Date.now()): boolean {
  return item.dueAt <= now
}

export const MASTERY_META: Record<Mastery, { label: string; className: string }> = {
  new: { label: 'New', className: 'bg-sky-500/10 text-sky-600 dark:text-sky-400' },
  learning: { label: 'Learning', className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  reviewing: { label: 'Reviewing', className: 'bg-violet-500/10 text-violet-600 dark:text-violet-400' },
  mastered: { label: 'Mastered', className: 'bg-brand-500/10 text-brand-600 dark:text-brand-400' },
}
