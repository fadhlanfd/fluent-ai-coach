export type CEFR = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
export type Tier = 'beginner' | 'intermediate' | 'advanced'

export const CEFR_LEVELS: CEFR[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

export function tierOf(level: CEFR): Tier {
  if (level === 'A1' || level === 'A2') return 'beginner'
  if (level === 'B1' || level === 'B2') return 'intermediate'
  return 'advanced'
}

export const TIER_META: Record<Tier, { label: string; range: string; index: number; blurb: string }> = {
  beginner: { label: 'Beginner', range: 'A1–A2', index: 1, blurb: 'Everyday survival English, core verbs & pronunciation' },
  intermediate: { label: 'Intermediate', range: 'B1–B2', index: 2, blurb: 'Workplace talk, storytelling, idioms & opinions' },
  advanced: { label: 'Advanced', range: 'C1–C2', index: 3, blurb: 'Negotiation, tech interviews & native nuance' },
}

/* ---------- Curriculum ---------- */

export interface VocabSeed {
  word: string
  phonetic: string
  meaningId: string
  example: string
  partOfSpeech?: string
}

export type Exercise =
  | { kind: 'flashcards'; cards: VocabSeed[] }
  | { kind: 'fill'; sentence: string; options: string[]; answer: string; explanation: string }
  | { kind: 'reorder'; answer: string; translation: string }
  | { kind: 'speak'; phrase: string; tip: string }

export interface Lesson {
  id: string
  title: string
  description: string
  xp: number
  exercises: Exercise[]
}

export type UnitIcon = 'coffee' | 'plane' | 'mic' | 'briefcase' | 'book' | 'message' | 'handshake' | 'cpu' | 'scale'

export interface Unit {
  id: string
  tier: Tier
  title: string
  subtitle: string
  icon: UnitIcon
  lessons: Lesson[]
}

/* ---------- Vocabulary vault ---------- */

export interface VocabItem extends VocabSeed {
  id: string
  source: 'lesson' | 'chat' | 'manual'
  addedAt: number
  /** Leitner box 0..5 */
  box: number
  dueAt: number
  reviews: number
  lapses: number
}

export type Mastery = 'new' | 'learning' | 'reviewing' | 'mastered'

/* ---------- Conversation ---------- */

export interface GrammarIssue {
  original: string
  fix: string
  explanation: string
}

export interface CoachFeedback {
  hasIssues: boolean
  corrected: string
  nativeVersion: string
  issues: GrammarIssue[]
  indonesianTip: string
  newVocab: VocabSeed[]
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: number
  viaVoice?: boolean
  /** Attached to user messages once the coach has reviewed them. */
  feedback?: CoachFeedback
  /** Assistant messages: vocabulary suggested alongside the reply. */
  vocab?: VocabSeed[]
  error?: boolean
}

export interface Conversation {
  id: string
  scenarioId: string
  title: string
  messages: ChatMessage[]
  createdAt: number
  updatedAt: number
  provider: AIProviderId
  /** Learner-chosen topic (Free Talk). */
  topic?: string
}

export interface Scenario {
  id: string
  title: string
  levels: string
  tier: Tier
  description: string
  icon: UnitIcon
  role: string
  roleplay: string
  opener: string
  /** Sandbox follow-up questions, asked in order. */
  script: string[]
  goals: string[]
}

/* ---------- Settings ---------- */

export type AIProviderId = 'sandbox' | 'anthropic' | 'openai'
export type Persona = 'coach' | 'strict'
export type ThemeMode = 'system' | 'light' | 'dark'
export type IndonesianMode = 'auto' | 'always' | 'never'

export interface Settings {
  provider: AIProviderId
  anthropicKey: string
  anthropicModel: string
  openaiKey: string
  openaiBaseUrl: string
  openaiModel: string
  persona: Persona
  theme: ThemeMode
  voiceURI: string
  speechRate: number
  autoSpeak: boolean
  blurAiText: boolean
  indonesianMode: IndonesianMode
}
