import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { getScenario } from '../data/scenarios'
import { createVocabItem, review, type ReviewGrade } from '../lib/srs'
import { dayKey, daysBetween, uid } from '../lib/utils'
import type { CEFR, ChatMessage, Conversation, Settings, VocabItem, VocabSeed } from '../types'

export type View = 'path' | 'studio' | 'vault'

export const DEFAULT_SETTINGS: Settings = {
  provider: 'sandbox',
  anthropicKey: '',
  anthropicModel: 'claude-sonnet-5-5',
  openaiKey: '',
  openaiBaseUrl: 'https://api.openai.com/v1',
  openaiModel: 'gpt-4o-mini',
  persona: 'coach',
  theme: 'system',
  voiceURI: '',
  speechRate: 1,
  autoSpeak: true,
  blurAiText: false,
  indonesianMode: 'auto',
}

interface LessonRecord {
  score: number
  completedAt: number
  attempts: number
}

interface PersistedState {
  level: CEFR | null
  placementDone: boolean
  xp: number
  xpByDay: Record<string, number>
  streak: { count: number; lastActiveDay: string | null; best: number }
  speakingSeconds: number
  completedLessons: Record<string, LessonRecord>
  vocab: VocabItem[]
  conversations: Conversation[]
  activeConversationId: string | null
  settings: Settings
}

interface Actions {
  setView: (v: View) => void
  openSettings: (open: boolean) => void
  completePlacement: (level: CEFR) => void
  setLevel: (level: CEFR) => void
  retakePlacement: () => void
  addXp: (amount: number) => void
  addSpeakingSeconds: (s: number) => void
  completeLesson: (lessonId: string, score: number, xp: number) => void
  saveVocab: (seed: VocabSeed, source: VocabItem['source']) => boolean
  reviewVocab: (id: string, grade: ReviewGrade) => void
  deleteVocab: (id: string) => void
  startConversation: (scenarioId: string, topic?: string) => string
  appendMessage: (conversationId: string, message: ChatMessage) => void
  updateMessage: (conversationId: string, messageId: string, patch: Partial<ChatMessage>) => void
  removeMessage: (conversationId: string, messageId: string) => void
  setActiveConversation: (id: string | null) => void
  deleteConversation: (id: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  resetAll: () => void
}

type State = PersistedState & { view: View; settingsOpen: boolean } & Actions

const INITIAL: PersistedState = {
  level: null,
  placementDone: false,
  xp: 0,
  xpByDay: {},
  streak: { count: 0, lastActiveDay: null, best: 0 },
  speakingSeconds: 0,
  completedLessons: {},
  vocab: [],
  conversations: [],
  activeConversationId: null,
  settings: DEFAULT_SETTINGS,
}

function bumpStreak(streak: PersistedState['streak']): PersistedState['streak'] {
  const today = dayKey()
  if (streak.lastActiveDay === today) return streak
  const gap = streak.lastActiveDay ? daysBetween(streak.lastActiveDay, today) : Infinity
  const count = gap === 1 ? streak.count + 1 : 1
  return { count, lastActiveDay: today, best: Math.max(streak.best, count) }
}

export const useAppStore = create<State>()(
  persist(
    (set, get) => ({
      ...INITIAL,
      view: 'path',
      settingsOpen: false,

      setView: (view) => set({ view }),
      openSettings: (settingsOpen) => set({ settingsOpen }),

      completePlacement: (level) => set({ level, placementDone: true }),
      setLevel: (level) => set({ level }),
      retakePlacement: () => set({ placementDone: false, settingsOpen: false }),

      addXp: (amount) =>
        set((s) => {
          const today = dayKey()
          return {
            xp: s.xp + amount,
            xpByDay: { ...s.xpByDay, [today]: (s.xpByDay[today] ?? 0) + amount },
            streak: bumpStreak(s.streak),
          }
        }),

      addSpeakingSeconds: (secs) => set((s) => ({ speakingSeconds: s.speakingSeconds + secs })),

      completeLesson: (lessonId, score, xp) => {
        const prev = get().completedLessons[lessonId]
        set((s) => ({
          completedLessons: {
            ...s.completedLessons,
            [lessonId]: {
              score: Math.max(score, prev?.score ?? 0),
              completedAt: Date.now(),
              attempts: (prev?.attempts ?? 0) + 1,
            },
          },
        }))
        // Replays earn a smaller reward.
        get().addXp(prev ? Math.round(xp / 2) : xp)
      },

      saveVocab: (seed, source) => {
        const exists = get().vocab.some((v) => v.word.toLowerCase() === seed.word.toLowerCase())
        if (exists) return false
        set((s) => ({ vocab: [createVocabItem(seed, source), ...s.vocab] }))
        return true
      },

      reviewVocab: (id, grade) => {
        set((s) => ({ vocab: s.vocab.map((v) => (v.id === id ? review(v, grade) : v)) }))
        get().addXp(grade === 'again' ? 1 : 3)
      },

      deleteVocab: (id) => set((s) => ({ vocab: s.vocab.filter((v) => v.id !== id) })),

      startConversation: (scenarioId, topic) => {
        const scenario = getScenario(scenarioId)
        const now = Date.now()
        const cleanTopic = topic?.trim().slice(0, 80) || undefined
        const opener = cleanTopic
          ? `Great choice! Let's talk about ${cleanTopic}. To start, what got you interested in it?`
          : scenario.opener
        const convo: Conversation = {
          id: uid('c_'),
          scenarioId,
          topic: cleanTopic,
          title: cleanTopic ?? scenario.title,
          provider: get().settings.provider,
          createdAt: now,
          updatedAt: now,
          messages: [{ id: uid('m_'), role: 'assistant', content: opener, createdAt: now }],
        }
        set((s) => ({
          conversations: [convo, ...s.conversations].slice(0, 30),
          activeConversationId: convo.id,
        }))
        return convo.id
      },

      appendMessage: (cid, message) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === cid ? { ...c, messages: [...c.messages, message], updatedAt: Date.now() } : c,
          ),
        })),

      updateMessage: (cid, mid, patch) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === cid
              ? { ...c, messages: c.messages.map((m) => (m.id === mid ? { ...m, ...patch } : m)) }
              : c,
          ),
        })),

      removeMessage: (cid, mid) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === cid ? { ...c, messages: c.messages.filter((m) => m.id !== mid) } : c,
          ),
        })),

      setActiveConversation: (activeConversationId) => set({ activeConversationId }),

      deleteConversation: (id) =>
        set((s) => ({
          conversations: s.conversations.filter((c) => c.id !== id),
          activeConversationId: s.activeConversationId === id ? null : s.activeConversationId,
        })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      resetAll: () =>
        set((s) => ({
          ...INITIAL,
          // Keep credentials & preferences; wipe learning data.
          settings: { ...s.settings },
          view: 'path',
          settingsOpen: false,
        })),
    }),
    {
      name: 'fluentai-store',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s): PersistedState => ({
        level: s.level,
        placementDone: s.placementDone,
        xp: s.xp,
        xpByDay: s.xpByDay,
        streak: s.streak,
        speakingSeconds: s.speakingSeconds,
        completedLessons: s.completedLessons,
        vocab: s.vocab,
        conversations: s.conversations,
        activeConversationId: s.activeConversationId,
        settings: s.settings,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<PersistedState>
        return { ...current, ...p, settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) } }
      },
    },
  ),
)

/** Streak that is still alive today (resets visually if a day was missed). */
export function useLiveStreak(): number {
  const streak = useAppStore((s) => s.streak)
  if (!streak.lastActiveDay) return 0
  const gap = daysBetween(streak.lastActiveDay, dayKey())
  return gap <= 1 ? streak.count : 0
}
