import { useCallback, useEffect, useRef, useState } from 'react'
import { getRecognitionCtor, mapRecognitionError, sttSupported, type MicErrorCode, type SRInstance } from '../lib/speech'
import { useAppStore } from '../store/useAppStore'

interface Options {
  /**
   * `true`  → keeps listening until stop() (push-to-talk / dictation).
   * `false` → stops automatically after the speaker pauses (hands-free turn-taking).
   */
  continuous?: boolean
  onFinal?: (text: string) => void
  onError?: (code: MicErrorCode) => void
}

export function useSpeechRecognition({ continuous = true, onFinal, onError }: Options = {}) {
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [error, setError] = useState<MicErrorCode | null>(null)
  const recRef = useRef<SRInstance | null>(null)
  const finalRef = useRef('')
  const startedAt = useRef(0)
  const cbRef = useRef({ onFinal, onError })
  useEffect(() => {
    cbRef.current = { onFinal, onError }
  })
  const addSpeakingSeconds = useAppStore((s) => s.addSpeakingSeconds)

  const start = useCallback((override?: { continuous?: boolean }) => {
    const Ctor = getRecognitionCtor()
    if (!Ctor) {
      setError('unsupported')
      cbRef.current.onError?.('unsupported')
      return
    }
    recRef.current?.abort()
    const rec = new Ctor()
    rec.lang = 'en-US'
    rec.continuous = override?.continuous ?? continuous
    rec.interimResults = true
    rec.maxAlternatives = 1
    finalRef.current = ''
    setInterim('')
    setError(null)

    rec.onstart = () => {
      startedAt.current = Date.now()
      setListening(true)
    }
    rec.onresult = (e) => {
      let finalText = ''
      let interimText = ''
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) finalText += r[0].transcript
        else interimText += r[0].transcript
      }
      finalRef.current = finalText
      setInterim((finalText + ' ' + interimText).trim())
    }
    rec.onerror = (e) => {
      const code = mapRecognitionError(e.error)
      if (e.error === 'aborted') return
      setError(code)
      cbRef.current.onError?.(code)
    }
    rec.onend = () => {
      setListening(false)
      recRef.current = null
      const text = finalRef.current.trim() || ''
      if (text) {
        const secs = Math.min(120, (Date.now() - startedAt.current) / 1000)
        addSpeakingSeconds(secs)
        cbRef.current.onFinal?.(text)
      }
    }
    recRef.current = rec
    try {
      rec.start()
    } catch {
      setError('unknown')
      cbRef.current.onError?.('unknown')
    }
  }, [continuous, addSpeakingSeconds])

  /** Stop and deliver whatever was recognised (including interim words). */
  const stop = useCallback(() => {
    const rec = recRef.current
    if (!rec) return
    rec.stop()
  }, [])

  /** Stop and throw away the result. */
  const abort = useCallback(() => {
    finalRef.current = ''
    recRef.current?.abort()
    setListening(false)
    setInterim('')
  }, [])

  useEffect(() => () => recRef.current?.abort(), [])

  return { supported: sttSupported, listening, interim, error, start, stop, abort, clearError: () => setError(null) }
}
