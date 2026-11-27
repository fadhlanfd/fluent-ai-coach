import { Loader2, Mic, MicOff, Phone, SendHorizonal, Square } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition'
import { MIC_ERROR_TEXT, stopSpeaking, type MicErrorCode } from '../../lib/speech'
import { cn } from '../../lib/utils'
import { toast } from '../../store/useToast'

interface Props {
  pending: boolean
  onSend: (text: string, viaVoice: boolean) => void
  onCancel: () => void
  onStartCall: () => void
}

/**
 * Text input + push-to-talk mic.
 * Hold the mic to talk (release to send), or tap once to start and tap again to send.
 */
export function Composer({ pending, onSend, onCancel, onStartCall }: Props) {
  const [text, setText] = useState('')
  const [micBlocked, setMicBlocked] = useState<MicErrorCode | null>(null)
  const pressedAt = useRef(0)
  const taRef = useRef<HTMLTextAreaElement>(null)

  const rec = useSpeechRecognition({
    continuous: true,
    onFinal: (t) => onSend(t, true),
    onError: (code) => {
      if (code === 'no-speech') {
        toast.info(MIC_ERROR_TEXT['no-speech'].title, MIC_ERROR_TEXT['no-speech'].body)
        return
      }
      if (code === 'permission' || code === 'no-mic' || code === 'unsupported') setMicBlocked(code)
      toast.error(MIC_ERROR_TEXT[code].title, MIC_ERROR_TEXT[code].body)
      taRef.current?.focus()
    },
  })

  useEffect(() => {
    const ta = taRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 160) + 'px'
  }, [text])

  const submit = () => {
    if (!text.trim() || pending) return
    onSend(text, false)
    setText('')
  }

  const onMicDown = () => {
    if (pending) return
    if (rec.listening) {
      rec.stop()
      return
    }
    stopSpeaking()
    pressedAt.current = Date.now()
    rec.start()
  }
  const onMicUp = () => {
    // Held long enough → push-to-talk release sends; a quick tap keeps listening (toggle mode).
    if (rec.listening && pressedAt.current && Date.now() - pressedAt.current > 400) rec.stop()
    pressedAt.current = 0
  }

  const micDisabled = !rec.supported || micBlocked === 'permission' || micBlocked === 'no-mic'

  return (
    <div className="border-t border-slate-200/80 bg-white/80 px-3 pt-3 pb-3 backdrop-blur-xl sm:px-4 dark:border-white/5 dark:bg-ink-950/80">
      {micDisabled && (
        <p className="mb-2 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
          <MicOff className="h-3.5 w-3.5" />
          {micBlocked ? MIC_ERROR_TEXT[micBlocked].title : MIC_ERROR_TEXT.unsupported.title} — text input is ready for you.
        </p>
      )}
      <div className="mx-auto flex max-w-3xl items-end gap-2">
        <button
          type="button"
          onPointerDown={onMicDown}
          onPointerUp={onMicUp}
          onPointerLeave={onMicUp}
          disabled={micDisabled || pending}
          className={cn(
            'relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition select-none active:scale-95 disabled:opacity-40',
            rec.listening ? 'bg-rose-500 text-white ring-4 ring-rose-500/25' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10',
          )}
          aria-label={rec.listening ? 'Stop and send voice message' : 'Hold to talk'}
          title="Hold to talk · or tap to start/stop"
        >
          {rec.listening && <span className="absolute inset-0 animate-ping rounded-xl bg-rose-500/30" />}
          {rec.listening ? <Square className="relative h-4 w-4 fill-current" /> : <Mic className="h-5 w-5" />}
        </button>

        <div className="relative flex-1">
          <textarea
            ref={taRef}
            rows={1}
            value={rec.listening ? rec.interim : text}
            readOnly={rec.listening}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                submit()
              }
            }}
            placeholder={rec.listening ? 'Listening… release or tap ■ to send' : 'Type in English… (Enter to send)'}
            className={cn('input block max-h-40 resize-none py-3 pr-12 text-[15px]', rec.listening && 'border-rose-400 ring-4 ring-rose-500/10')}
            aria-label="Message"
          />
          <button
            type="button"
            onClick={pending ? onCancel : submit}
            disabled={!pending && !text.trim()}
            className="absolute right-1.5 bottom-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white transition hover:bg-brand-400 active:scale-95 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/10"
            aria-label={pending ? 'Cancel' : 'Send'}
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <SendHorizonal className="h-4 w-4" />}
          </button>
        </div>

        <button
          type="button"
          onClick={onStartCall}
          className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-3 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-95 sm:px-4 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          aria-label="Start voice call"
        >
          <Phone className="h-4 w-4" />
          <span className="hidden sm:inline">Voice call</span>
        </button>
      </div>
    </div>
  )
}
