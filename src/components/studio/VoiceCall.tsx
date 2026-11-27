import { Captions, CaptionsOff, Hand, Infinity as Loop, MessageSquareText, Mic, MicOff, PhoneOff, Snail } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition'
import type { TutorResponse } from '../../lib/ai'
import { MIC_ERROR_TEXT, speak, stopSpeaking, type MicErrorCode } from '../../lib/speech'
import { cn } from '../../lib/utils'
import { useAppStore } from '../../store/useAppStore'
import type { Conversation, Scenario } from '../../types'
import { UnitIcon } from '../ui/UnitIcon'
import { Waveform, type WaveMode } from '../ui/Waveform'

type CallMode = 'handsfree' | 'ptt'

interface Props {
  conversation: Conversation
  scenario: Scenario
  send: (text: string, opts: { viaVoice: boolean }) => Promise<{ response: TutorResponse; messageId: string } | null>
  onClose: () => void
}

/**
 * Live voice call: listen → transcribe → LLM → speak → (hands-free) listen again.
 * Push-to-talk mode waits for the learner to hold the big button instead.
 */
export function VoiceCall({ conversation, scenario, send, onClose }: Props) {
  const settings = useAppStore((s) => s.settings)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const [mode, setMode] = useState<CallMode>('handsfree')
  // The call opens by speaking the tutor's latest line.
  const [phase, setPhase] = useState<WaveMode>('speaking')
  const [aiText, setAiText] = useState(() => [...conversation.messages].reverse().find((m) => m.role === 'assistant' && !m.error)?.content ?? scenario.opener)
  const [userText, setUserText] = useState('')
  const [lastFix, setLastFix] = useState<string | null>(null)
  const [slow, setSlow] = useState(false)
  const [micError, setMicError] = useState<MicErrorCode | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const openRef = useRef(true)
  const modeRef = useRef(mode)
  const emptyTurns = useRef(0)
  const slowRef = useRef(slow)
  useEffect(() => {
    modeRef.current = mode
    slowRef.current = slow
  }, [mode, slow])

  const subtitles = !settings.blurAiText

  // Recognition: hands-free stops after a pause; PTT keeps listening while held.
  const listenRef = useRef<() => void>(() => {})
  const gotFinalRef = useRef(false)
  const micErrorRef = useRef<MicErrorCode | null>(null)
  const handleFinal = useCallback(
    async (text: string) => {
      if (!openRef.current) return
      gotFinalRef.current = true
      emptyTurns.current = 0
      setUserText(text)
      setPhase('thinking')
      const result = await send(text, { viaVoice: true })
      if (!openRef.current) return
      if (!result) {
        setPhase('idle')
        return
      }
      const { response } = result
      setAiText(response.reply)
      setLastFix(response.feedback.hasIssues ? response.feedback.nativeVersion || response.feedback.corrected : null)
      setPhase('speaking')
      const s = useAppStore.getState().settings
      speak(response.reply, {
        id: result.messageId,
        voiceURI: s.voiceURI,
        rate: slowRef.current ? 0.75 : s.speechRate,
        onEnd: () => {
          if (!openRef.current) return
          if (modeRef.current === 'handsfree') listenRef.current()
          else setPhase('idle')
        },
      })
    },
    [send],
  )

  const rec = useSpeechRecognition({
    continuous: false,
    onFinal: handleFinal,
    onError: (code) => {
      if (code === 'no-speech') return
      micErrorRef.current = code
      setMicError(code)
      setPhase('idle')
    },
  })

  const recStart = rec.start
  const listen = useCallback(() => {
    if (!openRef.current) return
    stopSpeaking()
    setUserText('')
    setPhase('listening')
    gotFinalRef.current = false
    recStart({ continuous: modeRef.current === 'ptt' })
  }, [recStart])
  useEffect(() => {
    listenRef.current = listen
  }, [listen])

  // When recognition ends without a result, re-arm in hands-free mode (up to 3 silent turns).
  const wasListening = useRef(false)
  useEffect(() => {
    if (rec.listening) {
      wasListening.current = true
      return
    }
    if (!wasListening.current) return
    wasListening.current = false
    if (gotFinalRef.current || !openRef.current) return
    emptyTurns.current++
    if (modeRef.current === 'handsfree' && emptyTurns.current < 3 && !micErrorRef.current) {
      const t = window.setTimeout(() => listenRef.current(), 300)
      return () => window.clearTimeout(t)
    }
    setPhase('idle')
  }, [rec.listening])

  // On open: greet with the latest AI line, then start listening.
  useEffect(() => {
    openRef.current = true
    const s = useAppStore.getState().settings
    speak(aiText, {
      voiceURI: s.voiceURI,
      rate: s.speechRate,
      id: 'call-greeting',
      onEnd: () => openRef.current && listenRef.current(),
    })
    const timer = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => {
      openRef.current = false
      window.clearInterval(timer)
      stopSpeaking()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const hangUp = () => {
    openRef.current = false
    rec.abort()
    stopSpeaking()
    onClose()
  }

  const interrupt = () => {
    stopSpeaking()
    listen()
  }

  const switchMode = (m: CallMode) => {
    setMode(m)
    rec.abort()
    stopSpeaking()
    emptyTurns.current = 0
    if (m === 'handsfree') window.setTimeout(() => listenRef.current(), 150)
    else setPhase('idle')
  }

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')

  const status =
    phase === 'listening' ? 'Listening…' : phase === 'thinking' ? 'Thinking…' : phase === 'speaking' ? `${scenario.role.split(',')[0]} is speaking` : mode === 'ptt' ? 'Hold the button to talk' : 'Tap the mic to talk'

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in flex-col bg-gradient-to-b from-slate-950 via-ink-950 to-black text-white" role="dialog" aria-modal="true" aria-label="Voice call">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
            <UnitIcon name={scenario.icon} className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold">{scenario.role}</p>
            <p className="text-xs text-white/50 tabular-nums">
              {conversation.topic ?? scenario.title} · {mm}:{ss}
            </p>
          </div>
        </div>
        <div className="flex rounded-xl bg-white/10 p-1 text-xs font-semibold">
          <button onClick={() => switchMode('handsfree')} className={cn('flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition', mode === 'handsfree' && 'bg-white text-slate-900')}>
            <Loop className="h-3.5 w-3.5" /> Hands-free
          </button>
          <button onClick={() => switchMode('ptt')} className={cn('flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition', mode === 'ptt' && 'bg-white text-slate-900')}>
            <Hand className="h-3.5 w-3.5" /> Push-to-talk
          </button>
        </div>
      </div>

      {/* Center */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="relative flex h-40 w-40 items-center justify-center sm:h-48 sm:w-48">
          <span
            className={cn(
              'absolute inset-0 rounded-full blur-2xl transition-all duration-700',
              phase === 'listening' ? 'scale-110 bg-rose-500/30' : phase === 'speaking' ? 'scale-125 bg-brand-500/35' : phase === 'thinking' ? 'bg-violet-500/30' : 'bg-white/5',
            )}
          />
          <Waveform mode={phase} bars={24} className="relative h-28" />
        </div>
        <p className="mt-6 text-sm font-semibold tracking-wide text-white/70" aria-live="polite">
          {status}
        </p>

        <div className="mt-6 w-full max-w-xl space-y-4">
          {(phase === 'listening' || userText) && (
            <p className="text-lg text-white/90">
              <span className="mr-2 text-xs font-bold tracking-wide text-rose-300 uppercase">You</span>
              {phase === 'listening' ? rec.interim || '…' : userText}
            </p>
          )}
          {lastFix && phase !== 'listening' && (
            <p className="mx-auto max-w-md rounded-xl bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
              ✨ Try saying: “{lastFix}”
            </p>
          )}
          <div className="min-h-[4rem]">
            {subtitles ? (
              <p className="text-xl leading-relaxed font-medium sm:text-2xl">{aiText}</p>
            ) : (
              <p className="blur-reveal text-xl leading-relaxed font-medium sm:text-2xl" tabIndex={0} title="Subtitles off — hover to peek">
                {aiText}
              </p>
            )}
          </div>
        </div>

        {micError && (
          <div className="mt-6 max-w-md rounded-2xl bg-rose-500/15 p-4 text-left text-sm text-rose-100">
            <p className="flex items-center gap-2 font-semibold">
              <MicOff className="h-4 w-4" /> {MIC_ERROR_TEXT[micError].title}
            </p>
            <p className="mt-1 text-rose-100/80">{MIC_ERROR_TEXT[micError].body}</p>
            <button className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 font-semibold hover:bg-white/20" onClick={hangUp}>
              <MessageSquareText className="h-4 w-4" /> Switch to text chat
            </button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 px-6 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))] sm:gap-6">
        <button
          onClick={() => updateSettings({ blurAiText: !settings.blurAiText })}
          className={cn('flex h-12 w-12 items-center justify-center rounded-full transition', subtitles ? 'bg-white/10 hover:bg-white/20' : 'bg-white text-slate-900')}
          aria-label={subtitles ? 'Hide subtitles (listening practice)' : 'Show subtitles'}
          title={subtitles ? 'Subtitles on' : 'Subtitles off — listening practice'}
        >
          {subtitles ? <Captions className="h-5 w-5" /> : <CaptionsOff className="h-5 w-5" />}
        </button>

        {mode === 'ptt' ? (
          <button
            onPointerDown={() => phase !== 'thinking' && listen()}
            onPointerUp={() => rec.listening && rec.stop()}
            onPointerLeave={() => rec.listening && rec.stop()}
            disabled={phase === 'thinking' || micError === 'permission' || !rec.supported}
            className={cn(
              'flex h-20 w-20 touch-none items-center justify-center rounded-full transition select-none active:scale-95 disabled:opacity-40',
              rec.listening ? 'scale-110 bg-rose-500 ring-8 ring-rose-500/25' : 'bg-white text-slate-900',
            )}
            aria-label="Hold to talk"
          >
            <Mic className="h-8 w-8" />
          </button>
        ) : (
          <button
            onClick={() => (phase === 'speaking' ? interrupt() : rec.listening ? rec.stop() : listen())}
            disabled={phase === 'thinking' || micError === 'permission' || !rec.supported}
            className={cn(
              'flex h-20 w-20 items-center justify-center rounded-full transition active:scale-95 disabled:opacity-40',
              phase === 'listening' ? 'bg-rose-500 ring-8 ring-rose-500/25' : 'bg-white text-slate-900',
            )}
            aria-label={phase === 'speaking' ? 'Interrupt and speak' : phase === 'listening' ? 'Done speaking' : 'Start speaking'}
            title={phase === 'speaking' ? 'Tap to interrupt' : undefined}
          >
            {phase === 'speaking' ? <Hand className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
          </button>
        )}

        <button
          onClick={() => setSlow((s) => !s)}
          className={cn('flex h-12 w-12 flex-col items-center justify-center rounded-full text-[10px] font-bold transition', slow ? 'bg-white text-slate-900' : 'bg-white/10 hover:bg-white/20')}
          aria-label={slow ? 'Normal speed' : 'Slow speed (0.75x)'}
          aria-pressed={slow}
        >
          <Snail className="h-4 w-4" />
          {slow ? '0.75x' : '1.0x'}
        </button>
      </div>
      <div className="flex justify-center pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <button onClick={hangUp} className="flex items-center gap-2 rounded-full bg-rose-500 px-6 py-3 font-semibold transition hover:bg-rose-400 active:scale-95">
          <PhoneOff className="h-5 w-5" /> End call
        </button>
      </div>
    </div>
  )
}
