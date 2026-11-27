import { Keyboard, Mic, MicOff, Square } from 'lucide-react'
import { useState } from 'react'
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition'
import { MIC_ERROR_TEXT, type MicErrorCode } from '../../lib/speech'
import { cn, phraseSimilarity, wordMatches } from '../../lib/utils'
import { SpeakButton } from '../ui/SpeakButton'
import { Waveform } from '../ui/Waveform'
import { FeedbackBar } from './FeedbackBar'

const PASS = 0.7

export function SpeakChallenge({ phrase, tip, onDone }: { phrase: string; tip: string; onDone: (correct: boolean | null) => void }) {
  const [heard, setHeard] = useState('')
  const [score, setScore] = useState<number | null>(null)
  const [typed, setTyped] = useState('')
  const [micError, setMicError] = useState<MicErrorCode | null>(null)
  const [typing, setTyping] = useState(false)

  const evaluate = (text: string) => {
    setHeard(text)
    setScore(phraseSimilarity(phrase, text))
  }

  const rec = useSpeechRecognition({
    continuous: false,
    onFinal: evaluate,
    onError: (code) => {
      if (code === 'no-speech') return
      setMicError(code)
      if (code === 'permission' || code === 'unsupported' || code === 'no-mic') setTyping(true)
    },
  })
  const micAvailable = rec.supported && micError !== 'permission' && micError !== 'no-mic'
  const passed = score !== null && score >= PASS
  const state: 'idle' | 'correct' | 'wrong' = score === null ? 'idle' : passed ? 'correct' : 'wrong'
  const pct = score === null ? 0 : Math.round(score * 100)

  return (
    <>
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center px-4 py-6 text-center">
        <p className="text-sm font-bold text-slate-500 uppercase">Pronunciation challenge</p>
        <h2 className="mt-1 text-2xl font-bold">Say this sentence out loud</h2>

        <div className="card mt-6 w-full p-6">
          <p className="text-xl leading-relaxed font-semibold sm:text-2xl">
            {score === null
              ? phrase
              : wordMatches(phrase, heard).map((w, i) => (
                  <span key={i} className={cn('mr-1.5', w.ok ? 'text-brand-600 dark:text-brand-400' : 'text-rose-500 underline decoration-wavy')}>
                    {w.word}
                  </span>
                ))}
          </p>
          <div className="mt-3 flex justify-center gap-1">
            <SpeakButton text={phrase} id={`sp-${phrase}`} size="md" label="Listen" />
            <SpeakButton text={phrase} id={`sp-${phrase}`} slow size="md" />
          </div>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">💡 {tip}</p>
        </div>

        {!typing && micAvailable ? (
          <div className="mt-6 flex flex-col items-center">
            <Waveform mode={rec.listening ? 'listening' : 'idle'} bars={22} className="h-14" />
            <button
              onClick={() => (rec.listening ? rec.stop() : (setScore(null), setHeard(''), rec.start()))}
              disabled={state !== 'idle' && !rec.listening}
              className={cn(
                'mt-2 flex h-20 w-20 items-center justify-center rounded-full text-white transition active:scale-95',
                rec.listening ? 'bg-rose-500 ring-8 ring-rose-500/20' : 'bg-sky-500 shadow-[0_5px_0_0_#0369a1] hover:bg-sky-400',
              )}
              aria-label={rec.listening ? 'Stop recording' : 'Start recording'}
            >
              {rec.listening ? <Square className="h-7 w-7 fill-current" /> : <Mic className="h-8 w-8" />}
            </button>
            <p className="mt-3 min-h-[1.5rem] text-sm text-slate-500 dark:text-slate-400">
              {rec.listening ? rec.interim || 'Listening…' : heard ? `We heard: “${heard}”` : 'Tap the mic and speak'}
            </p>
            <button className="btn-ghost mt-1 text-xs" onClick={() => setTyping(true)}>
              <Keyboard className="h-3.5 w-3.5" /> Can’t speak right now? Type it
            </button>
          </div>
        ) : (
          <div className="mt-6 w-full">
            {micError && (
              <div className="mb-3 flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-left text-sm text-amber-700 dark:text-amber-300">
                <MicOff className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <b>{MIC_ERROR_TEXT[micError].title}.</b> {MIC_ERROR_TEXT[micError].body}
                </span>
              </div>
            )}
            {!rec.supported && !micError && (
              <div className="mb-3 rounded-xl bg-amber-500/10 p-3 text-left text-sm text-amber-700 dark:text-amber-300">
                {MIC_ERROR_TEXT.unsupported.body}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (typed.trim()) evaluate(typed)
              }}
            >
              <input
                className="input text-base"
                placeholder="Type the sentence…"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                disabled={state !== 'idle'}
                autoFocus
              />
            </form>
            {micAvailable && (
              <button className="btn-ghost mt-2 text-xs" onClick={() => setTyping(false)}>
                <Mic className="h-3.5 w-3.5" /> Use microphone
              </button>
            )}
          </div>
        )}
      </div>
      <FeedbackBar
        state={state}
        canCheck={typing ? typed.trim().length > 0 : false}
        onCheck={() => evaluate(typed)}
        checkLabel={typing ? 'Check' : 'Speak to continue'}
        onContinue={() => (passed ? onDone(true) : (setScore(null), setHeard('')))}
        title={passed ? `Great pronunciation · ${pct}% match` : `${pct}% match — try again`}
        continueLabel={passed ? 'Continue' : 'Try again'}
        detail={
          passed ? (
            'Clear and understandable. Keep it up!'
          ) : (
            <>
              Listen at 0.75x, then repeat chunk by chunk. Red words were missed.{' '}
              <button className="font-semibold underline" onClick={() => onDone(false)}>
                Move on
              </button>
            </>
          )
        }
        extra={
          <button className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200" onClick={() => onDone(null)}>
            Skip this one
          </button>
        }
      />
    </>
  )
}
