import { useCallback } from 'react'
import { speak, stopSpeaking, useSpeakingStore } from '../lib/speech'
import { useAppStore } from '../store/useAppStore'

/** Speak text with the user's preferred voice & rate. Toggles off if the same id is already playing. */
export function useSpeak() {
  const voiceURI = useAppStore((s) => s.settings.voiceURI)
  const rate = useAppStore((s) => s.settings.speechRate)
  const speakingId = useSpeakingStore((s) => s.speakingId)

  const say = useCallback(
    (text: string, opts: { id?: string; rate?: number; onEnd?: () => void; onStart?: () => void } = {}) => {
      if (opts.id && useSpeakingStore.getState().speakingId === opts.id) {
        stopSpeaking()
        return
      }
      speak(text, { voiceURI, rate: opts.rate ?? rate, id: opts.id, onEnd: opts.onEnd, onStart: opts.onStart })
    },
    [voiceURI, rate],
  )

  return { say, stop: stopSpeaking, speakingId }
}
