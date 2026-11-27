import { create } from 'zustand'

/* ------------------------------------------------------------------ */
/* Text-to-speech (speechSynthesis)                                    */
/* ------------------------------------------------------------------ */

export const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

interface SpeakingState {
  /** Id of whatever is currently being spoken (a message id, a word…). */
  speakingId: string | null
  setSpeaking: (id: string | null) => void
}

export const useSpeakingStore = create<SpeakingState>((set) => ({
  speakingId: null,
  setSpeaking: (speakingId) => set({ speakingId }),
}))

export function englishVoices(): SpeechSynthesisVoice[] {
  if (!ttsSupported) return []
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith('en'))
    .sort((a, b) => scoreVoice(b) - scoreVoice(a))
}

/** Prefer natural/neural-sounding US/UK voices. */
function scoreVoice(v: SpeechSynthesisVoice): number {
  let s = 0
  const n = v.name.toLowerCase()
  if (/natural|neural|premium|enhanced|online/.test(n)) s += 5
  if (/google|samantha|ava|allison|aria|jenny|guy|daniel|serena/.test(n)) s += 3
  if (v.lang === 'en-US') s += 2
  if (v.lang === 'en-GB') s += 1
  if (v.localService) s += 0.5
  return s
}

function pickVoice(voiceURI?: string): SpeechSynthesisVoice | undefined {
  const voices = englishVoices()
  return voices.find((v) => v.voiceURI === voiceURI) ?? voices[0]
}

/** Split long text into sentence chunks — Chrome cuts off utterances longer than ~15s. */
function chunkText(text: string): string[] {
  const parts = text.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) ?? [text]
  const chunks: string[] = []
  let buf = ''
  for (const p of parts) {
    if ((buf + p).length > 220 && buf) {
      chunks.push(buf.trim())
      buf = p
    } else buf += p
  }
  if (buf.trim()) chunks.push(buf.trim())
  return chunks
}

export interface SpeakOptions {
  id?: string
  rate?: number
  voiceURI?: string
  onStart?: () => void
  onEnd?: () => void
}

let currentToken = 0

export function speak(text: string, opts: SpeakOptions = {}): void {
  if (!ttsSupported || !text.trim()) {
    opts.onEnd?.()
    return
  }
  const synth = window.speechSynthesis
  synth.cancel()
  const token = ++currentToken
  const voice = pickVoice(opts.voiceURI)
  const chunks = chunkText(text)
  const { setSpeaking } = useSpeakingStore.getState()

  chunks.forEach((chunk, i) => {
    const u = new SpeechSynthesisUtterance(chunk)
    if (voice) u.voice = voice
    u.lang = voice?.lang ?? 'en-US'
    u.rate = opts.rate ?? 1
    u.pitch = 1
    if (i === 0) {
      u.onstart = () => {
        if (token !== currentToken) return
        setSpeaking(opts.id ?? 'tts')
        opts.onStart?.()
      }
    }
    if (i === chunks.length - 1) {
      const finish = () => {
        if (token !== currentToken) return
        setSpeaking(null)
        opts.onEnd?.()
      }
      u.onend = finish
      u.onerror = finish
    }
    synth.speak(u)
  })
  // Safari sometimes starts paused.
  if (synth.paused) synth.resume()
}

export function stopSpeaking(): void {
  if (!ttsSupported) return
  currentToken++
  window.speechSynthesis.cancel()
  useSpeakingStore.getState().setSpeaking(null)
}

/* ------------------------------------------------------------------ */
/* Speech recognition (Web Speech API)                                 */
/* ------------------------------------------------------------------ */

export interface SRAlternative {
  transcript: string
  confidence: number
}
export interface SRResult {
  isFinal: boolean
  length: number
  [index: number]: SRAlternative
}
export interface SRResultEvent {
  resultIndex: number
  results: { length: number; [index: number]: SRResult }
}
export interface SRErrorEvent {
  error: string
  message?: string
}
export interface SRInstance {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  start: () => void
  stop: () => void
  abort: () => void
  onstart: (() => void) | null
  onend: (() => void) | null
  onerror: ((e: SRErrorEvent) => void) | null
  onresult: ((e: SRResultEvent) => void) | null
}
type SRConstructor = new () => SRInstance

export function getRecognitionCtor(): SRConstructor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: SRConstructor; webkitSpeechRecognition?: SRConstructor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export const sttSupported = getRecognitionCtor() !== null

export type MicErrorCode = 'permission' | 'no-mic' | 'no-speech' | 'network' | 'unsupported' | 'unknown'

export function mapRecognitionError(code: string): MicErrorCode {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'permission'
    case 'audio-capture':
      return 'no-mic'
    case 'no-speech':
      return 'no-speech'
    case 'network':
      return 'network'
    default:
      return 'unknown'
  }
}

export const MIC_ERROR_TEXT: Record<MicErrorCode, { title: string; body: string }> = {
  permission: {
    title: 'Microphone access blocked',
    body: 'Allow microphone access in your browser’s address bar, then try again. You can keep practicing by typing.',
  },
  'no-mic': { title: 'No microphone found', body: 'Connect a microphone or switch to text input.' },
  'no-speech': { title: 'We didn’t hear anything', body: 'Try speaking a little louder or closer to the mic.' },
  network: {
    title: 'Speech service unavailable',
    body: 'Your browser’s speech recognition needs an internet connection. Use text input for now.',
  },
  unsupported: {
    title: 'Voice input not supported',
    body: 'Your browser doesn’t support speech recognition. Try Chrome, Edge or Safari — or just type.',
  },
  unknown: { title: 'Voice input error', body: 'Something went wrong with the microphone. Please try again.' },
}
