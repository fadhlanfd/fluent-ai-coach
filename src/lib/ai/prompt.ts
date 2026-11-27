import { tierOf, type CoachFeedback, type VocabSeed } from '../../types'
import type { TutorRequest } from './types'

/** JSON schema for structured output — every field required, no extra keys. */
export const TUTOR_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['reply', 'feedback'],
  properties: {
    reply: { type: 'string', description: 'Your in-character conversational reply. Plain text, spoken aloud.' },
    feedback: {
      type: 'object',
      additionalProperties: false,
      required: ['hasIssues', 'corrected', 'nativeVersion', 'issues', 'indonesianTip', 'newVocab'],
      properties: {
        hasIssues: { type: 'boolean' },
        corrected: { type: 'string' },
        nativeVersion: { type: 'string' },
        issues: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['original', 'fix', 'explanation'],
            properties: {
              original: { type: 'string' },
              fix: { type: 'string' },
              explanation: { type: 'string' },
            },
          },
        },
        indonesianTip: { type: 'string' },
        newVocab: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['word', 'phonetic', 'meaningId', 'example'],
            properties: {
              word: { type: 'string' },
              phonetic: { type: 'string' },
              meaningId: { type: 'string' },
              example: { type: 'string' },
            },
          },
        },
      },
    },
  },
} as const

const LEVEL_GUIDE: Record<ReturnType<typeof tierOf>, string> = {
  beginner:
    'Use very simple, high-frequency vocabulary and short sentences (max ~12 words each). Reply in 1–2 sentences. Speak slowly and clearly.',
  intermediate:
    'Use natural everyday and workplace English, some common idioms and phrasal verbs. Reply in 2–3 sentences.',
  advanced:
    'Use sophisticated, nuanced, native-level English, including idiomatic and professional register. Reply in 2–4 sentences.',
}

const PERSONA_GUIDE = {
  coach:
    'Persona: Patient Coach — warm, encouraging and supportive. Celebrate effort, keep the learner talking, and be gentle with corrections.',
  strict:
    'Persona: Strict Interviewer — professional, concise and demanding. Do not over-praise. Challenge vague answers, ask for specifics and precise language.',
}

const INDO_GUIDE = {
  auto: 'Write "indonesianTip" (in Bahasa Indonesia, 1–2 short sentences) ONLY when the learner made a mistake or used unnatural phrasing; otherwise an empty string.',
  always: 'Always write "indonesianTip" in Bahasa Indonesia (1–2 short sentences): explain a mistake, or share a useful tip about natural phrasing.',
  never: 'Always set "indonesianTip" to an empty string.',
}

function openerText(req: TutorRequest): string {
  const first = req.history.find((m) => m.role === 'assistant')
  return first?.content ?? req.scenario.opener
}

export function buildSystemPrompt(req: TutorRequest): string {
  const tier = tierOf(req.level)
  return [
    'You are FluentAI, an English conversation partner and tutor for Indonesian-speaking learners.',
    '',
    `## Roleplay\n${req.scenario.roleplay}\nYour character: ${req.scenario.role}.` +
      (req.topic ? `\nThe learner chose this topic: "${req.topic}". Keep the conversation centered on it.` : '') +
      `\nYou already opened the conversation with: "${openerText(req)}"`,
    '',
    `## Learner\nCEFR level: ${req.level}. ${LEVEL_GUIDE[tier]}`,
    PERSONA_GUIDE[req.persona],
    '',
    '## Each turn, return JSON with:',
    '- "reply": stay fully in character, respond naturally to what the learner said, and usually end with ONE question that keeps the conversation flowing. Plain conversational text only — no markdown, lists, emojis or stage directions; it is read aloud by text-to-speech. Never mention the feedback inside the reply.',
    '- "feedback" about the learner\'s LATEST message only:',
    '  - "hasIssues": true if there are grammar, word-choice or clearly unnatural phrasing problems.',
    '  - "corrected": the learner\'s message with only the errors fixed (keep their meaning and style). If there are no errors, repeat the message as-is.',
    '  - "nativeVersion": how a fluent native speaker would naturally say the same thing in this context.',
    '  - "issues": up to 3 items, each with the exact "original" fragment, the "fix", and a short, kind English "explanation". Empty array if none.',
    `  - ${INDO_GUIDE[req.indonesianMode]}`,
    '  - "newVocab": 0–2 useful words or phrases (from your reply or relevant to the topic) at the learner\'s level, each with IPA "phonetic", Indonesian "meaningId" and a short "example" sentence.',
    req.viaVoice
      ? '\nThe learner\'s message is a speech-to-text transcript: ignore missing punctuation, capitalization and obvious transcription glitches; focus on grammar and word choice.'
      : '',
    '\nIf the learner writes in Indonesian, gently encourage them in English to try again in English, and give the English version in "nativeVersion".',
  ]
    .filter((l) => l !== '')
    .join('\n')
}

/** Alternating user/assistant turns. The scenario opener lives in the system prompt, so turns start with the user. */
export function buildTurns(req: TutorRequest): { role: 'user' | 'assistant'; content: string }[] {
  const turns: { role: 'user' | 'assistant'; content: string }[] = []
  const clean = req.history.filter((m) => !m.error && m.content.trim())
  // Drop the leading assistant opener(s).
  let i = 0
  while (i < clean.length && clean[i].role === 'assistant') i++
  for (; i < clean.length; i++) {
    const m = clean[i]
    const last = turns[turns.length - 1]
    if (last && last.role === m.role) last.content += '\n' + m.content
    else turns.push({ role: m.role, content: m.content })
  }
  turns.push({ role: 'user', content: req.userMessage })
  // Ensure strict alternation at the end (merge if history ended with user).
  for (let k = turns.length - 1; k > 0; k--) {
    if (turns[k].role === turns[k - 1].role) {
      turns[k - 1].content += '\n' + turns[k].content
      turns.splice(k, 1)
    }
  }
  return turns
}

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

/** Defensive normalisation of model JSON → typed response pieces. */
export function normalizeTutorJson(raw: unknown, userMessage: string): { reply: string; feedback: CoachFeedback; vocab: VocabSeed[] } {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const fb = (obj.feedback && typeof obj.feedback === 'object' ? obj.feedback : {}) as Record<string, unknown>
  const issues = Array.isArray(fb.issues) ? fb.issues : []
  const vocab = Array.isArray(fb.newVocab) ? fb.newVocab : []
  const feedback: CoachFeedback = {
    hasIssues: Boolean(fb.hasIssues),
    corrected: str(fb.corrected, userMessage) || userMessage,
    nativeVersion: str(fb.nativeVersion, userMessage) || userMessage,
    issues: issues
      .map((i) => {
        const o = (i ?? {}) as Record<string, unknown>
        return { original: str(o.original), fix: str(o.fix), explanation: str(o.explanation) }
      })
      .filter((i) => i.original || i.fix)
      .slice(0, 3),
    indonesianTip: str(fb.indonesianTip),
    newVocab: [],
  }
  const seeds: VocabSeed[] = vocab
    .map((v) => {
      const o = (v ?? {}) as Record<string, unknown>
      return { word: str(o.word), phonetic: str(o.phonetic), meaningId: str(o.meaningId), example: str(o.example) }
    })
    .filter((v) => v.word)
    .slice(0, 2)
  feedback.newVocab = seeds
  if (feedback.issues.length > 0) feedback.hasIssues = true
  return { reply: str(obj.reply).trim(), feedback, vocab: seeds }
}

/** Extract the first JSON object from a string (handles stray code fences). */
export function parseJsonLoose(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    const match = text.match(/\{[\s\S]*\}/)
    if (match) return JSON.parse(match[0])
    throw new Error('Model did not return JSON')
  }
}
