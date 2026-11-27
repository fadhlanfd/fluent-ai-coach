import { BookmarkCheck, BookmarkPlus, RotateCw } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import { toast } from '../../store/useToast'
import type { VocabSeed } from '../../types'
import { SpeakButton } from '../ui/SpeakButton'
import { FeedbackBar } from './FeedbackBar'

export function Flashcards({ cards, onDone }: { cards: VocabSeed[]; onDone: () => void }) {
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const saveVocab = useAppStore((s) => s.saveVocab)
  const vocab = useAppStore((s) => s.vocab)
  const card = cards[i]
  const saved = vocab.some((v) => v.word.toLowerCase() === card.word.toLowerCase())

  const next = () => {
    if (i + 1 < cards.length) {
      setI(i + 1)
      setFlipped(false)
    } else onDone()
  }

  return (
    <>
      <div className="flex flex-1 flex-col items-center px-4 py-6">
        <p className="text-sm font-bold text-slate-500 uppercase">New words · {i + 1}/{cards.length}</p>
        <h2 className="mt-1 text-2xl font-bold">Tap the card to reveal the meaning</h2>

        <div className="card-flip mt-8 w-full max-w-md animate-pop" key={card.word}>
          <div
            role="button"
            tabIndex={0}
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setFlipped((f) => !f)}
            className={cn('card-flip-inner relative h-64 cursor-pointer', flipped && 'flipped')}
            aria-label={flipped ? 'Show word' : 'Show meaning'}
          >
            <div className="card-face card absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              {card.partOfSpeech && <span className="chip mb-3 bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400">{card.partOfSpeech}</span>}
              <p className="text-3xl font-extrabold tracking-tight">{card.word}</p>
              <p className="mt-2 font-mono text-sm text-slate-500 dark:text-slate-400">{card.phonetic}</p>
              <div className="mt-4 flex gap-1">
                <SpeakButton text={card.word} id={`fc-${card.word}`} size="md" label="Listen" />
                <SpeakButton text={card.word} id={`fc-${card.word}`} slow size="md" />
              </div>
              <RotateCw className="absolute right-4 bottom-4 h-4 w-4 text-slate-300 dark:text-slate-600" />
            </div>
            <div className="card-face card-back card absolute inset-0 flex flex-col items-center justify-center bg-brand-50 p-6 text-center dark:bg-ink-800">
              <p className="text-xs font-bold text-brand-600 uppercase dark:text-brand-400">Bahasa Indonesia</p>
              <p className="mt-1 text-2xl font-bold">{card.meaningId}</p>
              <p className="mt-5 text-slate-700 italic dark:text-slate-300">“{card.example}”</p>
              <div className="mt-2" onClick={(e) => e.stopPropagation()}>
                <SpeakButton text={card.example} id={`fc-ex-${card.word}`} label="Example" />
              </div>
            </div>
          </div>
        </div>

        <button
          className={cn('btn mt-6', saved ? 'text-brand-600 dark:text-brand-400' : 'btn-secondary')}
          onClick={() => {
            if (saveVocab(card, 'lesson')) toast.success('Saved to Vocabulary Vault', card.word)
          }}
          disabled={saved}
        >
          {saved ? <BookmarkCheck className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
          {saved ? 'In your vault' : 'Save to vault'}
        </button>
      </div>
      <FeedbackBar state="idle" canCheck onCheck={next} onContinue={next} checkLabel={i + 1 < cards.length ? 'Next card' : 'Continue'} />
    </>
  )
}
