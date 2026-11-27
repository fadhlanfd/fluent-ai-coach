import { useCallback, useEffect, useRef, useState } from 'react'
import { getScenario } from '../data/scenarios'
import { getTutorResponse, TutorError, type TutorResponse } from '../lib/ai'
import { speak } from '../lib/speech'
import { uid } from '../lib/utils'
import { useAppStore } from '../store/useAppStore'
import { toast } from '../store/useToast'
import type { ChatMessage } from '../types'

interface SendOptions {
  viaVoice?: boolean
  /** Speak the reply aloud after it arrives (text mode auto-speak). Voice call handles its own playback. */
  speakReply?: boolean
}

/**
 * Orchestrates one conversational turn:
 * user message → AI (live or sandbox) → coach feedback attached to the user
 * message → in-character reply appended → XP + optional TTS.
 */
export function useTutor(conversationId: string | null) {
  const [pending, setPending] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => () => abortRef.current?.abort(), [])

  const cancel = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setPending(false)
  }, [])

  const send = useCallback(
    async (text: string, opts: SendOptions = {}): Promise<{ response: TutorResponse; messageId: string } | null> => {
      const content = text.trim()
      if (!content || !conversationId) return null
      const state = useAppStore.getState()
      const convo = state.conversations.find((c) => c.id === conversationId)
      if (!convo) return null

      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      const userMsg: ChatMessage = { id: uid('m_'), role: 'user', content, createdAt: Date.now(), viaVoice: opts.viaVoice }
      state.appendMessage(conversationId, userMsg)
      setPending(true)

      try {
        const response = await getTutorResponse(
          {
            scenario: getScenario(convo.scenarioId),
            topic: convo.topic,
            level: state.level ?? 'A1',
            persona: state.settings.persona,
            indonesianMode: state.settings.indonesianMode,
            history: convo.messages,
            userMessage: content,
            viaVoice: Boolean(opts.viaVoice),
          },
          state.settings,
          controller.signal,
        )
        if (controller.signal.aborted) return null

        const s = useAppStore.getState()
        s.updateMessage(conversationId, userMsg.id, { feedback: response.feedback })
        const aiMsg: ChatMessage = {
          id: uid('m_'),
          role: 'assistant',
          content: response.reply,
          createdAt: Date.now(),
          vocab: response.vocab,
        }
        s.appendMessage(conversationId, aiMsg)
        s.addXp(response.feedback.hasIssues ? 5 : 8)

        if (opts.speakReply && s.settings.autoSpeak) {
          speak(response.reply, { id: aiMsg.id, voiceURI: s.settings.voiceURI, rate: s.settings.speechRate })
        }
        return { response, messageId: aiMsg.id }
      } catch (err) {
        if (controller.signal.aborted || (err instanceof TutorError && err.message === 'Request cancelled.')) return null
        const e = err instanceof TutorError ? err : new TutorError('Something went wrong.', String(err))
        toast.error(e.message, e.hint)
        useAppStore.getState().appendMessage(conversationId, {
          id: uid('m_'),
          role: 'assistant',
          content: `${e.message}${e.hint ? ' ' + e.hint : ''}`,
          createdAt: Date.now(),
          error: true,
        })
        return null
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null
          setPending(false)
        }
      }
    },
    [conversationId],
  )

  return { send, pending, cancel }
}
