import { AlertTriangle, BookmarkCheck, BookmarkPlus, Eye, Mic } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import { toast } from '../../store/useToast'
import type { ChatMessage, VocabSeed } from '../../types'
import { SpeakButton } from '../ui/SpeakButton'
import { FeedbackCard } from './FeedbackCard'

export function MessageBubble({ message, isLatestUser }: { message: ChatMessage; isLatestUser: boolean }) {
  const blur = useAppStore((s) => s.settings.blurAiText)
  const [revealed, setRevealed] = useState(false)

  if (message.role === 'user') {
    return (
      <div className="flex animate-slide-up flex-col items-end gap-1.5">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-500 px-4 py-2.5 text-[15px] leading-relaxed text-white shadow-sm sm:max-w-[75%]">
          {message.viaVoice && <Mic className="mr-1.5 mb-0.5 inline h-3.5 w-3.5 opacity-70" />}
          {message.content}
        </div>
        <div className="w-full max-w-[85%] sm:max-w-[75%]">
          {message.feedback ? (
            <FeedbackCard feedback={message.feedback} id={message.id} original={message.content} defaultOpen={isLatestUser && message.feedback.hasIssues} />
          ) : (
            <div className="flex justify-end gap-1 py-1" aria-label="Coach is reviewing">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-300 dark:bg-slate-600" style={{ animationDelay: `${i * 120}ms` }} />
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  if (message.error) {
    return (
      <div className="flex animate-slide-up items-start gap-2 rounded-2xl border border-rose-300/50 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        {message.content}
      </div>
    )
  }

  const hidden = blur && !revealed
  return (
    <div className="flex animate-slide-up flex-col items-start gap-1">
      <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-[15px] leading-relaxed shadow-sm ring-1 ring-slate-200/70 sm:max-w-[75%] dark:bg-ink-850 dark:ring-white/5">
        <p
          className={cn(hidden && 'blur-reveal cursor-pointer')}
          tabIndex={hidden ? 0 : undefined}
          onClick={() => hidden && setRevealed(true)}
          title={hidden ? 'Listening mode: tap to reveal' : undefined}
        >
          {message.content}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-0.5 pl-1">
        <SpeakButton text={message.content} id={message.id} label="1.0x" />
        <SpeakButton text={message.content} id={message.id} slow />
        {blur && (
          <button onClick={() => setRevealed((r) => !r)} className="inline-flex h-7 items-center gap-1 rounded-lg px-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5">
            <Eye className="h-3.5 w-3.5" /> {revealed ? 'Hide' : 'Reveal'}
          </button>
        )}
      </div>
      {message.vocab && message.vocab.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pl-1">
          {message.vocab.map((v) => (
            <VocabChip key={v.word} seed={v} />
          ))}
        </div>
      )}
    </div>
  )
}

function VocabChip({ seed }: { seed: VocabSeed }) {
  const saveVocab = useAppStore((s) => s.saveVocab)
  const saved = useAppStore((s) => s.vocab.some((v) => v.word.toLowerCase() === seed.word.toLowerCase()))
  return (
    <button
      onClick={() => saveVocab(seed, 'chat') && toast.success('Saved to vault', `${seed.word} — ${seed.meaningId}`)}
      disabled={saved}
      className={cn(
        'group inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs transition',
        saved
          ? 'border-brand-500/30 bg-brand-500/5 text-brand-700 dark:text-brand-300'
          : 'border-slate-200 bg-white hover:border-brand-400 hover:bg-brand-50 dark:border-white/10 dark:bg-ink-900 dark:hover:bg-brand-500/10',
      )}
      title={seed.example}
    >
      {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5 text-slate-400 group-hover:text-brand-500" />}
      <span className="font-semibold">{seed.word}</span>
      <span className="text-slate-500 dark:text-slate-400">· {seed.meaningId}</span>
    </button>
  )
}
