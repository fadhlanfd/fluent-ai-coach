import type { AIProviderId, CEFR, ChatMessage, CoachFeedback, IndonesianMode, Persona, Scenario, VocabSeed } from '../../types'

export interface TutorRequest {
  scenario: Scenario
  level: CEFR
  persona: Persona
  indonesianMode: IndonesianMode
  /** Conversation so far, NOT including the new user message. */
  history: ChatMessage[]
  userMessage: string
  viaVoice: boolean
  topic?: string
}

export interface TutorResponse {
  reply: string
  feedback: CoachFeedback
  vocab: VocabSeed[]
  provider: AIProviderId
}

export class TutorError extends Error {
  readonly hint?: string
  constructor(message: string, hint?: string) {
    super(message)
    this.name = 'TutorError'
    this.hint = hint
  }
}
