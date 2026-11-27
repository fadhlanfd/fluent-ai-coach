import { useEffect, useState } from 'react'
import { englishVoices, ttsSupported } from '../lib/speech'

export function useVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => englishVoices())
  useEffect(() => {
    if (!ttsSupported) return
    const update = () => setVoices(englishVoices())
    update()
    window.speechSynthesis.addEventListener('voiceschanged', update)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', update)
  }, [])
  return voices
}
