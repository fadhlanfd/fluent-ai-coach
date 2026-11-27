import { useEffect, useRef } from 'react'
import { cn } from '../../lib/utils'

export type WaveMode = 'idle' | 'listening' | 'thinking' | 'speaking'

interface Props {
  mode: WaveMode
  bars?: number
  className?: string
}

/**
 * Animated audio waveform. In `listening` mode it reads real microphone levels
 * through an AnalyserNode (falls back to a synthetic wave if mic metering isn't
 * available). `speaking` uses a synthesized voice-like envelope since browser
 * TTS output can't be metered.
 */
export function Waveform({ mode, bars = 28, className }: Props) {
  const barsRef = useRef<(HTMLSpanElement | null)[]>([])
  const modeRef = useRef(mode)
  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  // Microphone analyser while listening.
  const analyserRef = useRef<AnalyserNode | null>(null)
  useEffect(() => {
    if (mode !== 'listening' || !navigator.mediaDevices?.getUserMedia) return
    let stream: MediaStream | null = null
    let ctx: AudioContext | null = null
    let cancelled = false
    navigator.mediaDevices
      .getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop())
          return
        }
        stream = s
        ctx = new AudioContext()
        const src = ctx.createMediaStreamSource(s)
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 128
        analyser.smoothingTimeConstant = 0.75
        src.connect(analyser)
        analyserRef.current = analyser
      })
      .catch(() => {
        analyserRef.current = null
      })
    return () => {
      cancelled = true
      analyserRef.current = null
      stream?.getTracks().forEach((t) => t.stop())
      ctx?.close().catch(() => {})
    }
  }, [mode])

  useEffect(() => {
    let raf = 0
    const data = new Uint8Array(64)
    const start = performance.now()
    const tick = (now: number) => {
      const t = (now - start) / 1000
      const m = modeRef.current
      const analyser = analyserRef.current
      if (analyser && m === 'listening') analyser.getByteFrequencyData(data)
      for (let i = 0; i < bars; i++) {
        const el = barsRef.current[i]
        if (!el) continue
        const center = 1 - Math.abs(i - (bars - 1) / 2) / (bars / 2)
        let h: number
        if (m === 'listening' && analyser) {
          const bin = data[Math.floor((i / bars) * 40) + 2] / 255
          h = 0.08 + bin * (0.5 + center * 0.6)
        } else if (m === 'listening') {
          h = 0.12 + 0.25 * center * (0.5 + 0.5 * Math.sin(t * 6 + i * 0.6))
        } else if (m === 'speaking') {
          const env = 0.55 + 0.45 * Math.sin(t * 2.3) * Math.sin(t * 3.7 + 1)
          h = 0.1 + center * env * (0.45 + 0.45 * Math.abs(Math.sin(t * 9 + i * 1.3) * Math.cos(t * 5 + i * 0.4)))
        } else if (m === 'thinking') {
          h = 0.1 + 0.18 * Math.max(0, Math.sin(t * 4 - i * 0.35))
        } else {
          h = 0.06 + 0.03 * Math.sin(t * 1.5 + i * 0.5)
        }
        el.style.transform = `scaleY(${Math.min(1, Math.max(0.04, h))})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [bars])

  const color =
    mode === 'listening' ? 'bg-rose-500' : mode === 'speaking' ? 'bg-brand-500' : mode === 'thinking' ? 'bg-violet-500' : 'bg-slate-400 dark:bg-slate-600'

  return (
    <div className={cn('flex h-24 items-center justify-center gap-[5px]', className)} aria-hidden>
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          ref={(el) => {
            barsRef.current[i] = el
          }}
          className={cn('h-full w-[5px] origin-center rounded-full transition-colors duration-300', color)}
          style={{ transform: 'scaleY(0.06)' }}
        />
      ))}
    </div>
  )
}
